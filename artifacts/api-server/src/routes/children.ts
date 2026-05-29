import { Router } from "express";
import { db } from "@workspace/db";
import { childrenTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { getParentIdFromToken } from "./auth";

const router = Router();

function getParentId(req: any): number | null {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return null;
  return getParentIdFromToken(authHeader.slice(7));
}

router.get("/children", async (req, res) => {
  const parentId = getParentId(req);
  if (!parentId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const children = await db.select().from(childrenTable).where(eq(childrenTable.parentId, parentId));
  res.json(children.map(c => ({
    id: c.id, parentId: c.parentId, name: c.name, age: c.age, language: c.language,
    avatarType: c.avatarType, avatarColor: c.avatarColor ?? null, learningLevel: c.learningLevel,
    xp: c.xp, stars: c.stars, streak: c.streak, interests: c.interests ?? [], createdAt: c.createdAt,
  })));
});

router.post("/children", async (req, res) => {
  const parentId = getParentId(req);
  if (!parentId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const schema = z.object({
    name: z.string().min(1),
    age: z.number().int().min(2).max(12),
    language: z.enum(["fr", "en", "de-CH"]).default("fr"),
    avatarType: z.enum(["boy", "girl", "animal", "robot"]).default("boy"),
    avatarColor: z.string().optional(),
    learningLevel: z.enum(["pre-reader", "beginner", "intermediate", "advanced"]).default("beginner"),
    interests: z.array(z.string()).default([]),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const [child] = await db.insert(childrenTable).values({ ...parsed.data, parentId }).returning();
  res.status(201).json({
    id: child.id, parentId: child.parentId, name: child.name, age: child.age,
    language: child.language, avatarType: child.avatarType, avatarColor: child.avatarColor ?? null,
    learningLevel: child.learningLevel, xp: child.xp, stars: child.stars, streak: child.streak,
    interests: child.interests ?? [], createdAt: child.createdAt,
  });
});

router.get("/children/:childId", async (req, res) => {
  const parentId = getParentId(req);
  if (!parentId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const childId = parseInt(req.params.childId);
  const [child] = await db.select().from(childrenTable)
    .where(and(eq(childrenTable.id, childId), eq(childrenTable.parentId, parentId))).limit(1);
  if (!child) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: child.id, parentId: child.parentId, name: child.name, age: child.age,
    language: child.language, avatarType: child.avatarType, avatarColor: child.avatarColor ?? null,
    learningLevel: child.learningLevel, xp: child.xp, stars: child.stars, streak: child.streak,
    interests: child.interests ?? [], createdAt: child.createdAt,
  });
});

router.patch("/children/:childId", async (req, res) => {
  const parentId = getParentId(req);
  if (!parentId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const childId = parseInt(req.params.childId);
  const schema = z.object({
    name: z.string().optional(),
    age: z.number().int().optional(),
    language: z.string().optional(),
    avatarType: z.string().optional(),
    avatarColor: z.string().optional(),
    learningLevel: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input" }); return; }

  const [updated] = await db.update(childrenTable).set(parsed.data)
    .where(and(eq(childrenTable.id, childId), eq(childrenTable.parentId, parentId))).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json({
    id: updated.id, parentId: updated.parentId, name: updated.name, age: updated.age,
    language: updated.language, avatarType: updated.avatarType, avatarColor: updated.avatarColor ?? null,
    learningLevel: updated.learningLevel, xp: updated.xp, stars: updated.stars, streak: updated.streak,
    interests: updated.interests ?? [], createdAt: updated.createdAt,
  });
});

router.delete("/children/:childId", async (req, res) => {
  const parentId = getParentId(req);
  if (!parentId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const childId = parseInt(req.params.childId);
  await db.delete(childrenTable).where(and(eq(childrenTable.id, childId), eq(childrenTable.parentId, parentId)));
  res.status(204).send();
});

export default router;
