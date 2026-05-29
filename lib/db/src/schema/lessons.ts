import { pgTable, serial, text, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { subjectsTable } from "./subjects";

export const lessonsTable = pgTable("lessons", {
  id: serial("id").primaryKey(),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id, { onDelete: "cascade" }),
  titleKey: text("title_key").notNull(),
  descriptionKey: text("description_key").notNull(),
  ageGroup: varchar("age_group", { length: 10 }).notNull(),
  difficulty: integer("difficulty").notNull().default(1),
  estimatedMinutes: integer("estimated_minutes").notNull().default(5),
  thumbnailEmoji: text("thumbnail_emoji").notNull().default("📚"),
  audioInstructionKey: text("audio_instruction_key"),
  orderIndex: integer("order_index").notNull().default(0),
});

export const insertLessonSchema = createInsertSchema(lessonsTable).omit({ id: true });
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessonsTable.$inferSelect;
