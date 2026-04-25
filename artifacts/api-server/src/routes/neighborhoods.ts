import { Router, type IRouter } from "express";
import { db, neighborhoodsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/neighborhoods", async (_req, res) => {
  const rows = await db.select().from(neighborhoodsTable);
  res.json(rows);
});

export default router;
