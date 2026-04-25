import { Router, type IRouter } from "express";
import { db, needsTable, volunteersTable, activityTable } from "@workspace/db";
import { CreateNeedBody, AssignNeedBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function serialize(n: typeof needsTable.$inferSelect) {
  return {
    id: n.id,
    title: n.title,
    description: n.description,
    category: n.category,
    severity: n.severity,
    status: n.status,
    lat: n.lat,
    lng: n.lng,
    location: n.location,
    assignedVolunteerId: n.assignedVolunteerId,
    incidentId: n.incidentId,
    createdAt: n.createdAt.toISOString(),
  };
}


router.get("/needs", async (_req, res) => {
  const rows = await db.select().from(needsTable);
  res.json(rows.map(serialize));
});

router.post("/needs", async (req, res) => {
  const parsed = CreateNeedBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const data = parsed.data;
  const [row] = await db.insert(needsTable).values({
    title: data.title,
    description: data.description,
    category: data.category,
    severity: data.severity,
    lat: data.lat,
    lng: data.lng,
    location: data.location ?? null,
    incidentId: data.incidentId ?? null,
  }).returning();
  await db.insert(activityTable).values({ kind: "need.created", message: `New need: ${row.title}` });
  return res.status(201).json(serialize(row));
});

router.post("/needs/:id/assign", async (req, res) => {
  const id = Number(req.params.id);
  const parsed = AssignNeedBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  const [vol] = await db.select().from(volunteersTable).where(eq(volunteersTable.id, parsed.data.volunteerId));
  if (!vol) return res.status(404).json({ error: "Volunteer not found" });

  const [updated] = await db.update(needsTable)
    .set({ assignedVolunteerId: parsed.data.volunteerId, status: "assigned" })
    .where(eq(needsTable.id, id))
    .returning();
  if (!updated) return res.status(404).json({ error: "Need not found" });

  await db.update(volunteersTable).set({ status: "deployed", lastDeployedAt: new Date() }).where(eq(volunteersTable.id, parsed.data.volunteerId));
  await db.insert(activityTable).values({ kind: "need.assigned", message: `${vol.name} dispatched to "${updated.title}"` });

  return res.json(serialize(updated));
});

export default router;
