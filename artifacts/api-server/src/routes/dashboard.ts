import { Router } from "express";
import { db } from "@workspace/db";
import {
  childrenTable, parentsTable, lessonsTable, subjectsTable,
  exerciseAttemptsTable, lessonCompletionsTable, dailyMissionsTable,
  childBadgesTable,
} from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";

const router = Router();

function getAgeGroup(age: number): string {
  if (age <= 5) return "3-5";
  if (age <= 8) return "6-8";
  return "9-12";
}

async function getOrCreateDailyMissions(childId: number): Promise<any[]> {
  const today = new Date().toISOString().split("T")[0];
  const existing = await db.select().from(dailyMissionsTable)
    .where(and(eq(dailyMissionsTable.childId, childId), eq(dailyMissionsTable.missionDate, today)));
  if (existing.length > 0) return existing;

  const missions = [
    { childId, titleKey: "missions.complete_3_lessons", descriptionKey: "missions.complete_3_lessons_desc", type: "complete_lessons", targetCount: 3, currentCount: 0, completed: false, xpReward: 30, iconEmoji: "📚", missionDate: today },
    { childId, titleKey: "missions.earn_10_stars", descriptionKey: "missions.earn_10_stars_desc", type: "earn_stars", targetCount: 10, currentCount: 0, completed: false, xpReward: 20, iconEmoji: "⭐", missionDate: today },
    { childId, titleKey: "missions.play_game", descriptionKey: "missions.play_game_desc", type: "play_game", targetCount: 1, currentCount: 0, completed: false, xpReward: 15, iconEmoji: "🎮", missionDate: today },
  ];

  const created = await db.insert(dailyMissionsTable).values(missions).returning();
  return created;
}

router.get("/dashboard/:childId", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const [child] = await db.select().from(childrenTable).where(eq(childrenTable.id, childId)).limit(1);
  if (!child) { res.status(404).json({ error: "Not found" }); return; }

  const attempts = await db.select().from(exerciseAttemptsTable).where(eq(exerciseAttemptsTable.childId, childId));
  const completions = await db.select().from(lessonCompletionsTable).where(eq(lessonCompletionsTable.childId, childId));
  const totalXp = attempts.reduce((s, a) => s + a.xpEarned, 0);
  const totalStars = attempts.reduce((s, a) => s + a.starsEarned, 0);
  const correct = attempts.filter(a => a.correct).length;
  const accuracyPercent = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : 0;

  const ageGroup = getAgeGroup(child.age);
  const recommendedLessons = await db.select().from(lessonsTable).where(eq(lessonsTable.ageGroup, ageGroup)).limit(3);
  const firstLesson = recommendedLessons[0] ?? null;

  const missions = await getOrCreateDailyMissions(childId);

  const recommendations = recommendedLessons.slice(0, 3).map(l => ({
    lesson: {
      id: l.id, subjectId: l.subjectId, titleKey: l.titleKey, descriptionKey: l.descriptionKey,
      ageGroup: l.ageGroup, difficulty: l.difficulty, exerciseCount: 3,
      estimatedMinutes: l.estimatedMinutes, thumbnailEmoji: l.thumbnailEmoji,
      audioInstructionKey: l.audioInstructionKey ?? null,
    },
    reason: "continue_learning",
    priorityScore: 80,
  }));

  res.json({
    child: { id: child.id, parentId: child.parentId, name: child.name, age: child.age, language: child.language, avatarType: child.avatarType, avatarColor: child.avatarColor ?? null, learningLevel: child.learningLevel, xp: child.xp, stars: child.stars, streak: child.streak, interests: child.interests ?? [], createdAt: child.createdAt },
    progress: { childId, totalXp, totalStars, streak: child.streak, lessonsCompleted: completions.length, exercisesAttempted: attempts.length, accuracyPercent, totalMinutes: Math.round(attempts.reduce((s, a) => s + a.timeSpentSeconds, 0) / 60), strongSubjects: [], weakSubjects: [] },
    todayMissions: missions,
    recommendations,
    recentBadges: [],
    streak: child.streak,
    currentLesson: firstLesson ? { id: firstLesson.id, subjectId: firstLesson.subjectId, titleKey: firstLesson.titleKey, descriptionKey: firstLesson.descriptionKey, ageGroup: firstLesson.ageGroup, difficulty: firstLesson.difficulty, exerciseCount: 3, estimatedMinutes: firstLesson.estimatedMinutes, thumbnailEmoji: firstLesson.thumbnailEmoji, audioInstructionKey: firstLesson.audioInstructionKey ?? null } : null,
  });
});

router.get("/dashboard/parent/:parentId", async (req, res) => {
  const parentId = parseInt(req.params.parentId);
  const [parent] = await db.select().from(parentsTable).where(eq(parentsTable.id, parentId)).limit(1);
  if (!parent) { res.status(404).json({ error: "Not found" }); return; }

  const children = await db.select().from(childrenTable).where(eq(childrenTable.parentId, parentId));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const summaries = await Promise.all(children.map(async c => {
    const todayCompletions = await db.select().from(lessonCompletionsTable)
      .where(and(eq(lessonCompletionsTable.childId, c.id), gte(lessonCompletionsTable.completedAt, today)));
    return {
      child: { id: c.id, parentId: c.parentId, name: c.name, age: c.age, language: c.language, avatarType: c.avatarType, avatarColor: c.avatarColor ?? null, learningLevel: c.learningLevel, xp: c.xp, stars: c.stars, streak: c.streak, interests: c.interests ?? [], createdAt: c.createdAt },
      lessonsToday: todayCompletions.length,
      streak: c.streak,
      lastActive: c.createdAt,
      strongSubject: null,
    };
  }));

  res.json({
    parent: { id: parent.id, name: parent.name, email: parent.email, language: parent.language, country: parent.country ?? null, createdAt: parent.createdAt },
    childrenSummaries: summaries,
    totalStudyTimeToday: 0,
    weeklyHighlight: "Keep it up!",
  });
});

router.get("/missions/:childId/daily", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const missions = await getOrCreateDailyMissions(childId);
  res.json(missions);
});

router.get("/recommendations/:childId", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const [child] = await db.select().from(childrenTable).where(eq(childrenTable.id, childId)).limit(1);
  if (!child) { res.status(404).json({ error: "Not found" }); return; }

  const ageGroup = getAgeGroup(child.age);
  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.ageGroup, ageGroup)).limit(5);

  res.json(lessons.map(l => ({
    lesson: { id: l.id, subjectId: l.subjectId, titleKey: l.titleKey, descriptionKey: l.descriptionKey, ageGroup: l.ageGroup, difficulty: l.difficulty, exerciseCount: 3, estimatedMinutes: l.estimatedMinutes, thumbnailEmoji: l.thumbnailEmoji, audioInstructionKey: l.audioInstructionKey ?? null },
    reason: "continue_learning",
    priorityScore: 75,
  })));
});

export default router;
