import { pgTable, serial, text, integer, jsonb } from "drizzle-orm/pg-core";

export const organizationsTable = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  focusAreas: jsonb("focus_areas").$type<string[]>().notNull().default([]),
  sharedVolunteerCount: integer("shared_volunteer_count").notNull().default(0),
  conflictCount: integer("conflict_count").notNull().default(0),
});

export type OrganizationRow = typeof organizationsTable.$inferSelect;
