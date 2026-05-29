import { Router } from "express";
import { db } from "@workspace/db";
import { gamesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/games", async (req, res) => {
  const { ageGroup } = req.query as Record<string, string>;
  const games = await db.select().from(gamesTable);
  const filtered = ageGroup
    ? games.filter(g => (g.ageGroups as string[]).includes(ageGroup))
    : games;
  res.json(filtered.map(g => ({
    id: g.id, titleKey: g.titleKey, descriptionKey: g.descriptionKey,
    category: g.category, ageGroups: g.ageGroups, iconEmoji: g.iconEmoji,
    color: g.color, difficulty: g.difficulty,
  })));
});

router.get("/games/:gameId", async (req, res) => {
  const gameId = parseInt(req.params.gameId);
  const [game] = await db.select().from(gamesTable).where(eq(gamesTable.id, gameId)).limit(1);
  if (!game) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: game.id, titleKey: game.titleKey, descriptionKey: game.descriptionKey,
    category: game.category, ageGroups: game.ageGroups, iconEmoji: game.iconEmoji,
    color: game.color, difficulty: game.difficulty,
  });
});

export default router;
