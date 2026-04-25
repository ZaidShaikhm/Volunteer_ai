import { Router, type IRouter } from "express";
import { db, volunteersTable, activityTable } from "@workspace/db";
import { CreateVolunteerBody } from "@workspace/api-zod";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

function serialize(v: typeof volunteersTable.$inferSelect) {
  return {
    id: v.id,
    name: v.name,
    email: v.email,
    phone: v.phone,
    skills: v.skills ?? [],
    languages: v.languages ?? [],
    lat: v.lat,
    lng: v.lng,
    city: v.city,
    status: v.status,
    hoursLogged: v.hoursLogged,
    fatigueScore: v.fatigueScore,
    endorsements: v.endorsements,
    lastDeployedAt: v.lastDeployedAt ? v.lastDeployedAt.toISOString() : null,
    organizationId: v.organizationId,
    createdAt: v.createdAt.toISOString(),
  };
}

router.get("/volunteers", async (_req, res) => {
  const rows = await db.select().from(volunteersTable);
  res.json(rows.map(serialize));
});

router.get("/volunteers/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid id" });
  const [row] = await db.select().from(volunteersTable).where(eq(volunteersTable.id, id));
  if (!row) return res.status(404).json({ error: "Volunteer not found" });
  return res.json(serialize(row));
});

router.post("/volunteers", async (req, res) => {
  const parsed = CreateVolunteerBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const data = parsed.data;
  const [row] = await db.insert(volunteersTable).values({
    name: data.name,
    email: data.email,
    phone: data.phone ?? null,
    skills: data.skills,
    languages: data.languages,
    lat: data.lat,
    lng: data.lng,
    city: data.city ?? null,
    organizationId: data.organizationId ?? null,
  }).returning();
  await db.insert(activityTable).values({ kind: "volunteer.created", message: `New volunteer ${row.name} joined` });
  return res.status(201).json(serialize(row));
});

export default router;
