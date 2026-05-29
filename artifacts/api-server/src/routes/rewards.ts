import { Router } from "express";
import { db } from "@workspace/db";
import { badgesTable, childBadgesTable, childrenTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/rewards/:childId", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const [child] = await db.select().from(childrenTable).where(eq(childrenTable.id, childId)).limit(1);
  if (!child) { res.status(404).json({ error: "Not found" }); return; }

  const earnedRows = await db.select().from(childBadgesTable).where(eq(childBadgesTable.childId, childId));
  const allBadges = await db.select().from(badgesTable);

  const level = Math.floor(child.xp / 100) + 1;

  res.json({
    childId,
    totalStars: child.stars,
    totalXp: child.xp,
    level,
    badges: earnedRows.map(r => {
      const b = allBadges.find(b => b.id === r.badgeId);
      return b ? { id: b.id, nameKey: b.nameKey, descriptionKey: b.descriptionKey, iconEmoji: b.iconEmoji, color: b.color, earnedAt: r.earnedAt } : null;
    }).filter(Boolean),
    unlockedAvatarItems: [],
    nextRewardAt: level * 100 - child.xp,
  });
});

router.get("/rewards/:childId/badges", async (req, res) => {
  const childId = parseInt(req.params.childId);
  const earnedRows = await db.select().from(childBadgesTable).where(eq(childBadgesTable.childId, childId));
  const allBadges = await db.select().from(badgesTable);

  res.json(earnedRows.map(r => {
    const b = allBadges.find(b => b.id === r.badgeId);
    return b ? { id: b.id, nameKey: b.nameKey, descriptionKey: b.descriptionKey, iconEmoji: b.iconEmoji, color: b.color, earnedAt: r.earnedAt } : null;
  }).filter(Boolean));
});

export default router;
