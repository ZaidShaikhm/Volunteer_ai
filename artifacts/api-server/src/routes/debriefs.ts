import { Router, type IRouter } from "express";
import { db, debriefsTable, incidentsTable, activityTable } from "@workspace/db";
import { CreateDebriefBody } from "@workspace/api-zod";
import { desc, eq } from "drizzle-orm";
import { generateDebrief } from "../lib/ai";

const router: IRouter = Router();

function serialize(d: typeof debriefsTable.$inferSelect) {
  return {
    id: d.id,
    incidentId: d.incidentId,
    incidentName: d.incidentName,
    summary: d.summary,
    lessons: d.lessons ?? [],
    improvements: d.improvements ?? [],
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/debriefs", async (_req, res) => {
  const rows = await db.select().from(debriefsTable).orderBy(desc(debriefsTable.createdAt));
  res.json(rows.map(serialize));
});

router.post("/debriefs", async (req, res) => {
  const parsed = CreateDebriefBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const data = parsed.data;
  const [incident] = await db.select().from(incidentsTable).where(eq(incidentsTable.id, data.incidentId));
  if (!incident) return res.status(404).json({ error: "Incident not found" });

  const generated = await generateDebrief({ incidentName: incident.name, type: incident.type, notes: data.notes });

  const [row] = await db.insert(debriefsTable).values({
    incidentId: incident.id,
    incidentName: incident.name,
    summary: generated.summary,
    lessons: generated.lessons,
    improvements: generated.improvements,
  }).returning();
  await db.insert(activityTable).values({ kind: "debrief.created", message: `Debrief generated for ${incident.name}` });
  return res.status(201).json(serialize(row));
});

export default router;
