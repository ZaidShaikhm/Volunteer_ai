import { Router, type IRouter } from "express";
import { db, donorsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/donors", async (_req, res) => {
  const rows = await db.select().from(donorsTable);
  res.json(rows.map((d) => ({
    id: d.id,
    name: d.name,
    email: d.email,
    totalDonated: d.totalDonated,
    donationCount: d.donationCount,
    conversionScore: d.conversionScore,
    suggestedRole: d.suggestedRole,
    lastDonationAt: d.lastDonationAt.toISOString(),
  })));
});

export default router;
