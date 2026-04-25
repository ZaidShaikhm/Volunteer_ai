import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";

export const communityReportsTable = pgTable("community_reports", {
  id: serial("id").primaryKey(),
  message: text("message").notNull(),
  reporterName: text("reporter_name").notNull(),
  contact: text("contact"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  urgency: text("urgency").notNull().default("medium"),
  category: text("category").notNull().default("general"),
  status: text("status").notNull().default("new"),
  aiTriageNote: text("ai_triage_note"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type CommunityReportRow = typeof communityReportsTable.$inferSelect;
