import { pgTable, serial, text, integer, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gamesTable = pgTable("games", {
  id: serial("id").primaryKey(),
  titleKey: text("title_key").notNull(),
  descriptionKey: text("description_key").notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  ageGroups: jsonb("age_groups").$type<string[]>().notNull().default(["3-5", "6-8", "9-12"]),
  iconEmoji: text("icon_emoji").notNull(),
  color: text("color").notNull(),
  difficulty: integer("difficulty").notNull().default(1),
});

export const insertGameSchema = createInsertSchema(gamesTable).omit({ id: true });
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof gamesTable.$inferSelect;
