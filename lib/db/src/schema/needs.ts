import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const needsTable = pgTable("needs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  severity: integer("severity").notNull(),
  status: text("status").notNull().default("open"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  location: text("location"),
  assignedVolunteerId: integer("assigned_volunteer_id"),
  incidentId: integer("incident_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type NeedRow = typeof needsTable.$inferSelect;
