import { Router, type IRouter } from "express";
import { db, organizationsTable, volunteersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/organizations", async (_req, res) => {
  const orgs = await db.select().from(organizationsTable);
  const vols = await db.select().from(volunteersTable);
  res.json(orgs.map((o: typeof organizationsTable.$inferSelect) => ({
    id: o.id,
    name: o.name,
    focusAreas: o.focusAreas ?? [],
    volunteerCount: vols.filter((v: typeof volunteersTable.$inferSelect) => v.organizationId === o.id).length,
    sharedVolunteerCount: o.sharedVolunteerCount,
    conflictCount: o.conflictCount,
  })));
});

export default router;
