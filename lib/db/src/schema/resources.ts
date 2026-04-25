import { pgTable, serial, text, integer, real } from "drizzle-orm/pg-core";

export const resourcesTable = pgTable("resources", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  location: text("location").notNull(),
  currentQty: integer("current_qty").notNull().default(0),
  predictedDemand: integer("predicted_demand").notNull().default(0),
  gapScore: real("gap_score").notNull().default(0),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
});

export type ResourceRow = typeof resourcesTable.$inferSelect;
