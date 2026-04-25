import { Router, type IRouter } from "express";
import { db, volunteersTable, needsTable, incidentsTable, resourcesTable, donorsTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { AiMatchVolunteersBody, AiSimulateBody, AiOnboardBody, AiDonorNudgeBody } from "@workspace/api-zod";
import {
  rankVolunteerMatches,
  generateForecast,
  generateSimulation,
  assessBurnout,
  multilingualOnboard,
  predictResourceGaps,
  sdgImpact,
  donorNudge,
  haversine,
} from "../lib/ai";

const router: IRouter = Router();

router.post("/match", async (req, res) => {
  const parsed = AiMatchVolunteersBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [need] = await db.select().from(needsTable).where(eq(needsTable.id, parsed.data.needId));
  if (!need) return res.status(404).json({ error: "Need not found" });
  const allVols = await db.select().from(volunteersTable);
  const candidates = allVols
    .filter((v) => v.status !== "offline")
    .map((v) => ({ ...v, skills: v.skills ?? [], languages: v.languages ?? [] }));

  const result = await rankVolunteerMatches({
    need: { title: need.title, description: need.description, category: need.category, severity: need.severity, lat: need.lat, lng: need.lng },
    volunteers: candidates,
  });

  const matches = result.matches.map((m) => {
    const vol = candidates.find((v) => v.id === m.volunteerId);
    if (!vol) return null;
    return {
      volunteer: {
        id: vol.id,
        name: vol.name,
        email: vol.email,
        phone: vol.phone,
        skills: vol.skills,
        languages: vol.languages,
        lat: vol.lat,
        lng: vol.lng,
        city: vol.city,
        status: vol.status,
        hoursLogged: vol.hoursLogged,
        fatigueScore: vol.fatigueScore,
        endorsements: vol.endorsements,
        lastDeployedAt: vol.lastDeployedAt ? vol.lastDeployedAt.toISOString() : null,
        organizationId: vol.organizationId,
        createdAt: vol.createdAt.toISOString(),
      },
      score: m.score,
      distanceKm: Math.round(haversine(need.lat, need.lng, vol.lat, vol.lng) * 10) / 10,
      reasons: m.reasons,
    };
  }).filter((m): m is NonNullable<typeof m> => m !== null);

  return res.json({ reasoning: result.reasoning, matches });
});

router.get("/forecast", async (_req, res) => {
  const [needs, incidents, vols] = await Promise.all([
    db.select().from(needsTable),
    db.select().from(incidentsTable),
    db.select().from(volunteersTable),
  ]);
  const forecast = await generateForecast({
    recentNeeds: needs.length,
    activeIncidents: incidents.filter((i) => i.status === "active").length,
    volunteerCount: vols.length,
  });
  res.json(forecast);
});

router.post("/simulate", async (req, res) => {
  const parsed = AiSimulateBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const sim = await generateSimulation(parsed.data);
  await db.insert(activityTable).values({ kind: "simulation.run", message: `Crisis simulation: ${parsed.data.disasterType} in ${parsed.data.location}` });
  return res.json(sim);
});

router.get("/burnout", async (_req, res) => {
  const vols = await db.select().from(volunteersTable);
  const result = await assessBurnout({ volunteers: vols });
  return res.json(result);
});

router.post("/onboard", async (req, res) => {
  const parsed = AiOnboardBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const result = await multilingualOnboard({
    language: parsed.data.language,
    message: parsed.data.message,
    history: parsed.data.history ?? [],
  });
  return res.json(result);
});

router.get("/resource-gap", async (_req, res) => {
  const resources = await db.select().from(resourcesTable);
  const result = await predictResourceGaps({ resources });
  return res.json(result);
});

router.get("/sdg-impact", async (_req, res) => {
  const [vols, needs] = await Promise.all([
    db.select().from(volunteersTable),
    db.select().from(needsTable),
  ]);
  const totalHours = vols.reduce((s, v) => s + (v.hoursLogged || 0), 0);
  const closed = needs.filter((n) => n.status === "closed").length;
  const categories: Record<string, number> = {};
  for (const n of needs) categories[n.category] = (categories[n.category] || 0) + 1;
  const result = await sdgImpact({
    totalHours,
    volunteerCount: vols.length,
    needsClosed: closed,
    categories,
  });
  return res.json(result);
});

router.post("/donor-nudge", async (req, res) => {
  const parsed = AiDonorNudgeBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });
  const [donor] = await db.select().from(donorsTable).where(eq(donorsTable.id, parsed.data.donorId));
  if (!donor) return res.status(404).json({ error: "Donor not found" });
  const result = await donorNudge({ donor });
  return res.json(result);
});

export default router;
