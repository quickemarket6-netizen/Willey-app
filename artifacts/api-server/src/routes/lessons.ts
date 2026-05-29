import { Router } from "express";
import { db } from "@workspace/db";
import { lessonsTable, exercisesTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";

const router = Router();

router.get("/lessons", async (req, res) => {
  const { subjectId, ageGroup } = req.query as Record<string, string>;

  const conditions = [];
  if (subjectId) conditions.push(eq(lessonsTable.subjectId, parseInt(subjectId)));
  if (ageGroup) conditions.push(eq(lessonsTable.ageGroup, ageGroup));

  const lessons = conditions.length
    ? await db.select().from(lessonsTable).where(conditions.length === 1 ? conditions[0] : and(...conditions))
    : await db.select().from(lessonsTable);

  const allExercises = await db.select({ lessonId: exercisesTable.lessonId, count: sql<number>`count(*)` })
    .from(exercisesTable).groupBy(exercisesTable.lessonId);
  const countMap = Object.fromEntries(allExercises.map(e => [e.lessonId, Number(e.count)]));

  res.json(lessons.map(l => ({
    id: l.id, subjectId: l.subjectId, titleKey: l.titleKey, descriptionKey: l.descriptionKey,
    ageGroup: l.ageGroup, difficulty: l.difficulty, exerciseCount: countMap[l.id] ?? 0,
    estimatedMinutes: l.estimatedMinutes, thumbnailEmoji: l.thumbnailEmoji,
    audioInstructionKey: l.audioInstructionKey ?? null,
  })));
});

router.get("/lessons/:lessonId", async (req, res) => {
  const lessonId = parseInt(req.params.lessonId);
  const [lesson] = await db.select().from(lessonsTable).where(eq(lessonsTable.id, lessonId)).limit(1);
  if (!lesson) { res.status(404).json({ error: "Not found" }); return; }

  const exercises = await db.select().from(exercisesTable)
    .where(eq(exercisesTable.lessonId, lessonId));

  res.json({
    id: lesson.id, subjectId: lesson.subjectId, titleKey: lesson.titleKey,
    descriptionKey: lesson.descriptionKey, ageGroup: lesson.ageGroup,
    difficulty: lesson.difficulty, thumbnailEmoji: lesson.thumbnailEmoji,
    estimatedMinutes: lesson.estimatedMinutes,
    exercises: exercises.map(e => ({
      id: e.id, lessonId: e.lessonId, type: e.type, instructionKey: e.instructionKey,
      difficulty: e.difficulty, orderIndex: e.orderIndex, content: e.content,
      correctAnswer: e.correctAnswer, hintKey: e.hintKey ?? null,
    })),
  });
});

export default router;
