import { pgTable, serial, text, integer, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { lessonsTable } from "./lessons";

export const exercisesTable = pgTable("exercises", {
  id: serial("id").primaryKey(),
  lessonId: integer("lesson_id").notNull().references(() => lessonsTable.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 30 }).notNull(),
  instructionKey: text("instruction_key").notNull(),
  difficulty: integer("difficulty").notNull().default(1),
  orderIndex: integer("order_index").notNull().default(0),
  content: jsonb("content").$type<Record<string, unknown>>().notNull().default({}),
  correctAnswer: text("correct_answer").notNull(),
  hintKey: text("hint_key"),
});

export const insertExerciseSchema = createInsertSchema(exercisesTable).omit({ id: true });
export type InsertExercise = z.infer<typeof insertExerciseSchema>;
export type Exercise = typeof exercisesTable.$inferSelect;
