import { pgTable, serial, text, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const subjectsTable = pgTable("subjects", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 50 }).notNull().unique(),
  nameKey: text("name_key").notNull(),
  iconEmoji: text("icon_emoji").notNull(),
  color: text("color").notNull(),
  ageGroups: jsonb("age_groups").$type<string[]>().notNull().default(["3-5", "6-8", "9-12"]),
});

export const insertSubjectSchema = createInsertSchema(subjectsTable).omit({ id: true });
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjectsTable.$inferSelect;
