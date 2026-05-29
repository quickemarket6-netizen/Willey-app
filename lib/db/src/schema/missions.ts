import { pgTable, serial, text, integer, boolean, varchar, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { childrenTable } from "./children";

export const dailyMissionsTable = pgTable("daily_missions", {
  id: serial("id").primaryKey(),
  childId: integer("child_id").notNull().references(() => childrenTable.id, { onDelete: "cascade" }),
  titleKey: text("title_key").notNull(),
  descriptionKey: text("description_key").notNull(),
  type: varchar("type", { length: 30 }).notNull(),
  targetCount: integer("target_count").notNull().default(1),
  currentCount: integer("current_count").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  xpReward: integer("xp_reward").notNull().default(20),
  iconEmoji: text("icon_emoji").notNull().default("⭐"),
  missionDate: date("mission_date").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertDailyMissionSchema = createInsertSchema(dailyMissionsTable).omit({ id: true, createdAt: true });
export type InsertDailyMission = z.infer<typeof insertDailyMissionSchema>;
export type DailyMission = typeof dailyMissionsTable.$inferSelect;
