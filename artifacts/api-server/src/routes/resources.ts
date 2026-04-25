import { Router, type IRouter } from "express";
import { db, resourcesTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/resources", async (_req, res) => {
  const rows = await db.select().from(resourcesTable);
  res.json(rows);
});

export default router;
