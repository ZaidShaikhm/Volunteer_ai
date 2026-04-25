import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";

export const donorsTable = pgTable("donors", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  totalDonated: real("total_donated").notNull().default(0),
  donationCount: integer("donation_count").notNull().default(0),
  conversionScore: real("conversion_score").notNull().default(0),
  suggestedRole: text("suggested_role"),
  lastDonationAt: timestamp("last_donation_at").notNull().defaultNow(),
});

export type DonorRow = typeof donorsTable.$inferSelect;
