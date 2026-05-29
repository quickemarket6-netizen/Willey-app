import { Router } from "express";
import { db } from "@workspace/db";
import { parentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createHash, randomBytes } from "crypto";

const router = Router();

function hashPassword(password: string): string {
  const salt = "school4willey";
  return createHash("sha256").update(password + salt).digest("hex");
}

function generateToken(parentId: number): string {
  return `tok_${parentId}_${randomBytes(16).toString("hex")}`;
}

export const tokenStore = new Map<string, number>();

export function getParentIdFromToken(token: string): number | null {
  return tokenStore.get(token) ?? null;
}

router.post("/auth/register", async (req, res) => {
  const schema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8),
    language: z.enum(["fr", "en", "de-CH"]).default("fr"),
    country: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { name, email, password, language, country } = parsed.data;

  const existing = await db.select().from(parentsTable).where(eq(parentsTable.email, email)).limit(1);
  if (existing.length > 0) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const [parent] = await db.insert(parentsTable).values({
    name, email, passwordHash: hashPassword(password), language, country,
  }).returning();

  const token = generateToken(parent.id);
  tokenStore.set(token, parent.id);

  res.status(201).json({
    token,
    parent: { id: parent.id, name: parent.name, email: parent.email, language: parent.language, country: parent.country ?? null, createdAt: parent.createdAt },
  });
});

router.post("/auth/login", async (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email, password } = parsed.data;

  const [parent] = await db.select().from(parentsTable).where(eq(parentsTable.email, email)).limit(1);
  if (!parent || parent.passwordHash !== hashPassword(password)) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = generateToken(parent.id);
  tokenStore.set(token, parent.id);

  res.json({
    token,
    parent: { id: parent.id, name: parent.name, email: parent.email, language: parent.language, country: parent.country ?? null, createdAt: parent.createdAt },
  });
});

router.post("/auth/logout", (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    tokenStore.delete(authHeader.slice(7));
  }
  res.json({ ok: true });
});

router.get("/auth/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const token = authHeader.slice(7);
  const parentId = tokenStore.get(token);
  if (!parentId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const [parent] = await db.select().from(parentsTable).where(eq(parentsTable.id, parentId)).limit(1);
  if (!parent) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  res.json({ id: parent.id, name: parent.name, email: parent.email, language: parent.language, country: parent.country ?? null, createdAt: parent.createdAt });
});

export default router;
