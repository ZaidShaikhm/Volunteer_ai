import { pgTable, serial, text, integer, real } from "drizzle-orm/pg-core";

export const neighborhoodsTable = pgTable("neighborhoods", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  vulnerabilityScore: real("vulnerability_score").notNull(),
  elderlyPct: real("elderly_pct").notNull(),
  floodRisk: real("flood_risk").notNull(),
  infrastructureScore: real("infrastructure_score").notNull(),
  population: integer("population").notNull(),
});

export type NeighborhoodRow = typeof neighborhoodsTable.$inferSelect;
