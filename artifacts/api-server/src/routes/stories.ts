import { Router } from "express";
import { db } from "@workspace/db";
import { storiesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/stories", async (req, res) => {
  const { ageGroup, language } = req.query as Record<string, string>;
  const stories = await db.select().from(storiesTable);
  const filtered = stories.filter(s =>
    (!ageGroup || s.ageGroup === ageGroup) &&
    (!language || s.language === language)
  );
  res.json(filtered.map(s => ({
    id: s.id, titleKey: s.titleKey, descriptionKey: s.descriptionKey,
    ageGroup: s.ageGroup, language: s.language, pageCount: s.pageCount,
    iconEmoji: s.iconEmoji, color: s.color, availableOffline: s.availableOffline,
  })));
});

router.get("/stories/:storyId", async (req, res) => {
  const storyId = parseInt(req.params.storyId);
  const [story] = await db.select().from(storiesTable).where(eq(storiesTable.id, storyId)).limit(1);
  if (!story) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: story.id, titleKey: story.titleKey, descriptionKey: story.descriptionKey,
    ageGroup: story.ageGroup, language: story.language, pageCount: story.pageCount,
    iconEmoji: story.iconEmoji, color: story.color, availableOffline: story.availableOffline,
  });
});

export default router;
