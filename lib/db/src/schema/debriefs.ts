import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export const debriefsTable = pgTable("debriefs", {
  id: serial("id").primaryKey(),
  incidentId: integer("incident_id").notNull(),
  incidentName: text("incident_name").notNull(),
  summary: text("summary").notNull(),
  lessons: jsonb("lessons").$type<string[]>().notNull().default([]),
  improvements: jsonb("improvements").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type DebriefRow = typeof debriefsTable.$inferSelect;
