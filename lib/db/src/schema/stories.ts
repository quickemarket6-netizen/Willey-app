import { pgTable, serial, text, integer, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const storiesTable = pgTable("stories", {
  id: serial("id").primaryKey(),
  titleKey: text("title_key").notNull(),
  descriptionKey: text("description_key").notNull(),
  ageGroup: varchar("age_group", { length: 10 }).notNull(),
  language: varchar("language", { length: 10 }).notNull().default("fr"),
  pageCount: integer("page_count").notNull().default(5),
  iconEmoji: text("icon_emoji").notNull(),
  color: text("color").notNull().default("#4CAF50"),
  availableOffline: boolean("available_offline").notNull().default(true),
});

export const insertStorySchema = createInsertSchema(storiesTable).omit({ id: true });
export type InsertStory = z.infer<typeof insertStorySchema>;
export type Story = typeof storiesTable.$inferSelect;
