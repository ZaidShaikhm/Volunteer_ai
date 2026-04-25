import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import volunteersRouter from "./volunteers";
import needsRouter from "./needs";
import incidentsRouter from "./incidents";
import organizationsRouter from "./organizations";
import resourcesRouter from "./resources";
import neighborhoodsRouter from "./neighborhoods";
import communityRouter from "./community";
import donorsRouter from "./donors";
import debriefsRouter from "./debriefs";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(volunteersRouter);
router.use(needsRouter);
router.use(incidentsRouter);
router.use(organizationsRouter);
router.use(resourcesRouter);
router.use(neighborhoodsRouter);
router.use(communityRouter);
router.use(donorsRouter);
router.use(debriefsRouter);
router.use("/ai", aiRouter);

export default router;
