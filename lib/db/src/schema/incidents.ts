import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const incidentsTable = pgTable("incidents", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  severity: integer("severity").notNull(),
  status: text("status").notNull().default("active"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  location: text("location"),
  affectedPopulation: integer("affected_population").notNull().default(0),
  startedAt: timestamp("started_at").notNull().defaultNow(),
});

export type IncidentRow = typeof incidentsTable.$inferSelect;
