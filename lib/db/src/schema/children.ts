import { pgTable, serial, text, integer, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { parentsTable } from "./parents";

export const childrenTable = pgTable("children", {
  id: serial("id").primaryKey(),
  parentId: integer("parent_id").notNull().references(() => parentsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  language: varchar("language", { length: 10 }).notNull().default("fr"),
  avatarType: varchar("avatar_type", { length: 20 }).notNull().default("boy"),
  avatarColor: text("avatar_color"),
  learningLevel: varchar("learning_level", { length: 20 }).notNull().default("beginner"),
  interests: jsonb("interests").$type<string[]>().default([]),
  xp: integer("xp").notNull().default(0),
  stars: integer("stars").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertChildSchema = createInsertSchema(childrenTable).omit({ id: true, createdAt: true, xp: true, stars: true, streak: true });
export type InsertChild = z.infer<typeof insertChildSchema>;
export type Child = typeof childrenTable.$inferSelect;
