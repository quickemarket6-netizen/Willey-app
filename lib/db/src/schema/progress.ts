import { pgTable, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { childrenTable } from "./children";
import { exercisesTable } from "./exercises";
import { lessonsTable } from "./lessons";

export const exerciseAttemptsTable = pgTable("exercise_attempts", {
  id: serial("id").primaryKey(),
  childId: integer("child_id").notNull().references(() => childrenTable.id, { onDelete: "cascade" }),
  exerciseId: integer("exercise_id").notNull().references(() => exercisesTable.id, { onDelete: "cascade" }),
  answer: varchar("answer", { length: 500 }).notNull(),
  correct: boolean("correct").notNull(),
  timeSpentSeconds: integer("time_spent_seconds").notNull().default(0),
  xpEarned: integer("xp_earned").notNull().default(0),
  starsEarned: integer("stars_earned").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lessonCompletionsTable = pgTable("lesson_completions", {
  id: serial("id").primaryKey(),
  childId: integer("child_id").notNull().references(() => childrenTable.id, { onDelete: "cascade" }),
  lessonId: integer("lesson_id").notNull().references(() => lessonsTable.id, { onDelete: "cascade" }),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
  starsEarned: integer("stars_earned").notNull().default(0),
});

export const insertExerciseAttemptSchema = createInsertSchema(exerciseAttemptsTable).omit({ id: true, createdAt: true });
export type InsertExerciseAttempt = z.infer<typeof insertExerciseAttemptSchema>;
export type ExerciseAttempt = typeof exerciseAttemptsTable.$inferSelect;
