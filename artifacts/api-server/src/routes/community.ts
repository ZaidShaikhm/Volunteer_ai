import { Router, type IRouter } from "express";
import { db, communityReportsTable, activityTable } from "@workspace/db";
import { CreateCommunityReportBody } from "@workspace/api-zod";
import { desc } from "drizzle-orm";
import { triageReport } from "../lib/ai";

const router: IRouter = Router();

function serialize(r: typeof communityReportsTable.$inferSelect) {
  return {
    id: r.id,
    message: r.message,
    reporterName: r.reporterName,
    contact: r.contact,
    lat: r.lat,
    lng: r.lng,
    urgency: r.urgency,
    category: r.category,
    status: r.status,
    aiTriageNote: r.aiTriageNote,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/community-reports", async (_req, res) => {
  const rows = await db.select().from(communityReportsTable).orderBy(desc(communityReportsTable.createdAt));
  res.json(rows.map(serialize));
});

router.post("/community-reports", async (req, res) => {
  const parsed = CreateCommunityReportBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const data = parsed.data;

  let urgency = "medium";
  let category = "general";
  let aiTriageNote: string | null = null;
  try {
    const triaged = await triageReport(data.message);
    urgency = triaged.urgency;
    category = triaged.category;
    aiTriageNote = triaged.note;
  } catch (err) {
    req.log?.warn({ err }, "Triage failed; using defaults");
  }

  const [row] = await db.insert(communityReportsTable).values({
    message: data.message,
    reporterName: data.reporterName,
    contact: data.contact ?? null,
    lat: data.lat,
    lng: data.lng,
    urgency,
    category,
    aiTriageNote,
    status: "routed",
  }).returning();

  await db.insert(activityTable).values({ kind: "community.report", message: `Citizen report from ${row.reporterName} — ${urgency} urgency` });
  return res.status(201).json(serialize(row));
});

export default router;
