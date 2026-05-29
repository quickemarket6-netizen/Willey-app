import { Router } from "express";
import { db } from "@workspace/db";
import { exerciseAttemptsTable, lessonCompletionsTable, subjectsTable, lessonsTable } from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";

const router = Router();

router.get("/progress/:childId", async (req, res) => {
  const childId = parseInt(req.params.childId);

  const attempts = await db.select().from(exerciseAttemptsTable).where(eq(exerciseAttemptsTable.childId, childId));
  const completions = await db.select().from(lessonCompletionsTable).where(eq(lessonCompletionsTable.childId, childId));

  const totalXp = attempts.reduce((s, a) => s + a.xpEarned, 0);
  const totalStars = attempts.reduce((s, a) => s + a.starsEarned, 0);
  const correct = attempts.filter(a => a.correct).length;
  const accuracyPercent = attempts.length > 0 ? Math.round((correct / attempts.length) * 100) : 0;
  const totalMinutes = Math.round(attempts.reduce((s, a) => s + a.timeSpentSeconds, 0) / 60);

  res.json({
    childId,
    totalXp,
    totalStars,
    streak: 0,
    lessonsCompleted: completions.length,
    exercisesAttempted: attempts.length,
    accuracyPercent,
    totalMinutes,
    strongSubjects: [],
    weakSubjects: [],
  });
});

router.get("/progress/:childId/weekly", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const attempts = await db.select().from(exerciseAttemptsTable)
    .where(and(eq(exerciseAttemptsTable.childId, childId), gte(exerciseAttemptsTable.createdAt, sevenDaysAgo)));

  const byDay = new Map<string, { xp: number; minutes: number }>();
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    byDay.set(d.toISOString().split("T")[0], { xp: 0, minutes: 0 });
  }

  for (const a of attempts) {
    const day = a.createdAt.toISOString().split("T")[0];
    if (byDay.has(day)) {
      const entry = byDay.get(day)!;
      entry.xp += a.xpEarned;
      entry.minutes += Math.round(a.timeSpentSeconds / 60);
    }
  }

  const completions = await db.select().from(lessonCompletionsTable)
    .where(and(eq(lessonCompletionsTable.childId, childId), gte(lessonCompletionsTable.completedAt, sevenDaysAgo)));
  const completionsByDay = new Map<string, number>();
  for (const c of completions) {
    const day = c.completedAt.toISOString().split("T")[0];
    completionsByDay.set(day, (completionsByDay.get(day) ?? 0) + 1);
  }

  const result = Array.from(byDay.entries()).reverse().map(([date, v]) => ({
    date,
    xpEarned: v.xp,
    lessonsCompleted: completionsByDay.get(date) ?? 0,
    minutesStudied: v.minutes,
  }));

  res.json(result);
});

router.get("/progress/:childId/subjects", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const subjects = await db.select().from(subjectsTable);
  const allLessons = await db.select().from(lessonsTable);
  const completions = await db.select().from(lessonCompletionsTable).where(eq(lessonCompletionsTable.childId, childId));

  const completedLessonIds = new Set(completions.map(c => c.lessonId));

  res.json(subjects.map(s => {
    const subjectLessons = allLessons.filter(l => l.subjectId === s.id);
    const completed = subjectLessons.filter(l => completedLessonIds.has(l.id)).length;
    return {
      subjectId: s.id, subjectSlug: s.slug, nameKey: s.nameKey,
      lessonsCompleted: completed, totalLessons: subjectLessons.length,
      accuracyPercent: 0, iconEmoji: s.iconEmoji, color: s.color,
    };
  }));
});

export default router;
