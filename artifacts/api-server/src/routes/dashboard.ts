import { Router, type IRouter } from "express";
import { db, volunteersTable, needsTable, incidentsTable, activityTable } from "@workspace/db";
import { and, eq, gte, sql, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res) => {
  const [vols, needs, incidents] = await Promise.all([
    db.select().from(volunteersTable),
    db.select().from(needsTable),
    db.select().from(incidentsTable),
  ]);

  const activeVolunteers = vols.filter((v) => v.status === "available" || v.status === "deployed").length;
  const deployedToday = vols.filter((v) => v.status === "deployed").length;
  const openNeeds = needs.filter((n) => n.status === "open" || n.status === "assigned" || n.status === "in_progress").length;
  const activeIncidents = incidents.filter((i) => i.status === "active").length;
  const capacityPct = vols.length === 0 ? 0 : Math.min(100, Math.round((deployedToday / Math.max(1, activeVolunteers)) * 100));
  const hoursThisWeek = Math.round(vols.reduce((sum, v) => sum + (v.hoursLogged || 0), 0) * 0.18);

  const alerts: { id: string; level: "info" | "warning" | "critical"; message: string }[] = [];
  if (activeIncidents > 0) {
    alerts.push({ id: "active-incidents", level: "critical", message: `${activeIncidents} active incident${activeIncidents > 1 ? "s" : ""} requiring coordination` });
  }
  const highSeverityNeeds = needs.filter((n) => n.severity >= 4 && n.status === "open").length;
  if (highSeverityNeeds > 0) {
    alerts.push({ id: "high-severity", level: "warning", message: `${highSeverityNeeds} unassigned high-severity needs` });
  }
  const fatigued = vols.filter((v) => v.fatigueScore >= 70).length;
  if (fatigued > 0) {
    alerts.push({ id: "fatigue", level: "warning", message: `${fatigued} volunteers showing high fatigue — consider rotating` });
  }
  if (alerts.length === 0) {
    alerts.push({ id: "all-clear", level: "info", message: "All systems nominal — capacity in healthy range" });
  }

  res.json({
    activeVolunteers,
    openNeeds,
    activeIncidents,
    capacityPct,
    deployedToday,
    hoursThisWeek,
    alerts,
  });
});

router.get("/dashboard/activity", async (_req, res) => {
  const rows = await db.select().from(activityTable).orderBy(desc(activityTable.createdAt)).limit(30);
  res.json(rows.map((r) => ({ id: r.id, kind: r.kind, message: r.message, createdAt: r.createdAt.toISOString() })));
});

export default router;
