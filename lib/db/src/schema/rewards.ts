import { pgTable, serial, text, integer, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { childrenTable } from "./children";

export const badgesTable = pgTable("badges", {
  id: serial("id").primaryKey(),
  nameKey: text("name_key").notNull(),
  descriptionKey: text("description_key").notNull(),
  iconEmoji: text("icon_emoji").notNull(),
  color: text("color").notNull(),
  requirementType: varchar("requirement_type", { length: 50 }).notNull(),
  requirementValue: integer("requirement_value").notNull().default(1),
});

export const childBadgesTable = pgTable("child_badges", {
  id: serial("id").primaryKey(),
  childId: integer("child_id").notNull().references(() => childrenTable.id, { onDelete: "cascade" }),
  badgeId: integer("badge_id").notNull().references(() => badgesTable.id, { onDelete: "cascade" }),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
});

export const insertBadgeSchema = createInsertSchema(badgesTable).omit({ id: true });
export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type Badge = typeof badgesTable.$inferSelect;
