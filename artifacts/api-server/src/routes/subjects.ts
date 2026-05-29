import { Router } from "express";
import { db } from "@workspace/db";
import { subjectsTable, lessonsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/subjects", async (req, res) => {
  const { ageGroup } = req.query as { ageGroup?: string };
  const allSubjects = await db.select().from(subjectsTable);
  const allLessons = await db.select().from(lessonsTable);

  const filtered = ageGroup
    ? allSubjects.filter(s => (s.ageGroups as string[]).includes(ageGroup))
    : allSubjects;

  res.json(filtered.map(s => ({
    id: s.id, slug: s.slug, nameKey: s.nameKey, iconEmoji: s.iconEmoji,
    color: s.color, ageGroups: s.ageGroups,
    lessonCount: allLessons.filter(l => l.subjectId === s.id && (!ageGroup || l.ageGroup === ageGroup)).length,
  })));
});

router.get("/subjects/:subjectId", async (req, res) => {
  const subjectId = parseInt(req.params.subjectId);
  const [subject] = await db.select().from(subjectsTable).where(eq(subjectsTable.id, subjectId)).limit(1);
  if (!subject) { res.status(404).json({ error: "Not found" }); return; }

  const lessons = await db.select().from(lessonsTable).where(eq(lessonsTable.subjectId, subjectId));
  res.json({
    id: subject.id, slug: subject.slug, nameKey: subject.nameKey, iconEmoji: subject.iconEmoji,
    color: subject.color, ageGroups: subject.ageGroups,
    lessons: lessons.map(l => ({
      id: l.id, subjectId: l.subjectId, titleKey: l.titleKey, descriptionKey: l.descriptionKey,
      ageGroup: l.ageGroup, difficulty: l.difficulty, exerciseCount: 0,
      estimatedMinutes: l.estimatedMinutes, thumbnailEmoji: l.thumbnailEmoji,
      audioInstructionKey: l.audioInstructionKey ?? null,
    })),
  });
});

export default router;
