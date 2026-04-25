import { pgTable, serial, text, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";

export const volunteersTable = pgTable("volunteers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  skills: jsonb("skills").$type<string[]>().notNull().default([]),
  languages: jsonb("languages").$type<string[]>().notNull().default([]),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  city: text("city"),
  status: text("status").notNull().default("available"),
  hoursLogged: real("hours_logged").notNull().default(0),
  fatigueScore: real("fatigue_score").notNull().default(20),
  endorsements: integer("endorsements").notNull().default(0),
  lastDeployedAt: timestamp("last_deployed_at"),
  organizationId: integer("organization_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type VolunteerRow = typeof volunteersTable.$inferSelect;
