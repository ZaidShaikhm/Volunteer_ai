import { Router, type IRouter } from "express";
import { db, incidentsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/incidents", async (_req, res) => {
  const rows = await db.select().from(incidentsTable);
  res.json(rows.map((i) => ({
    id: i.id,
    name: i.name,
    type: i.type,
    severity: i.severity,
    status: i.status,
    lat: i.lat,
    lng: i.lng,
    location: i.location,
    affectedPopulation: i.affectedPopulation,
    startedAt: i.startedAt.toISOString(),
  })));
});

export default router;
