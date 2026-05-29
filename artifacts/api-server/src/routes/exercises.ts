import { Router } from "express";
import { db } from "@workspace/db";
import { exercisesTable, exerciseAttemptsTable, childrenTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

router.get("/exercises/:exerciseId", async (req, res) => {
  const exerciseId = parseInt(req.params.exerciseId);
  const [exercise] = await db.select().from(exercisesTable).where(eq(exercisesTable.id, exerciseId)).limit(1);
  if (!exercise) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: exercise.id, lessonId: exercise.lessonId, type: exercise.type,
    instructionKey: exercise.instructionKey, difficulty: exercise.difficulty,
    orderIndex: exercise.orderIndex, content: exercise.content,
    correctAnswer: exercise.correctAnswer, hintKey: exercise.hintKey ?? null,
  });
});

router.post("/exercises/:exerciseId/attempt", async (req, res) => {
  const exerciseId = parseInt(req.params.exerciseId);
  const schema = z.object({
    childId: z.number().int(),
    answer: z.string(),
    timeSpentSeconds: z.number().int().default(0),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const [exercise] = await db.select().from(exercisesTable).where(eq(exercisesTable.id, exerciseId)).limit(1);
  if (!exercise) { res.status(404).json({ error: "Not found" }); return; }

  const correct = parsed.data.answer.trim().toLowerCase() === exercise.correctAnswer.trim().toLowerCase();
  const xpEarned = correct ? 10 * exercise.difficulty : 2;
  const starsEarned = correct ? Math.min(3, exercise.difficulty) : 0;

  await db.insert(exerciseAttemptsTable).values({
    childId: parsed.data.childId,
    exerciseId,
    answer: parsed.data.answer,
    correct,
    timeSpentSeconds: parsed.data.timeSpentSeconds,
    xpEarned,
    starsEarned,
  });

  if (correct) {
    const [child] = await db.select().from(childrenTable).where(eq(childrenTable.id, parsed.data.childId)).limit(1);
    if (child) {
      await db.update(childrenTable).set({
        xp: child.xp + xpEarned,
        stars: child.stars + starsEarned,
      }).where(eq(childrenTable.id, parsed.data.childId));
    }
  }

  res.json({
    correct,
    xpEarned,
    starsEarned,
    feedbackKey: correct ? "good_job" : "try_again",
    badgeEarned: null,
  });
});

export default router;
