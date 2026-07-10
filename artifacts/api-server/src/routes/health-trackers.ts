import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, bloodPressureReadingsTable, bloodSugarReadingsTable } from "@workspace/db";
import {
  ListBloodPressureReadingsQueryParams,
  CreateBloodPressureReadingBody,
  DeleteBloodPressureReadingParams,
  ListBloodSugarReadingsQueryParams,
  CreateBloodSugarReadingBody,
  DeleteBloodSugarReadingParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bp-readings", async (req, res): Promise<void> => {
  const parsed = ListBloodPressureReadingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const readings = await db
    .select()
    .from(bloodPressureReadingsTable)
    .where(eq(bloodPressureReadingsTable.userId, parsed.data.userId))
    .orderBy(bloodPressureReadingsTable.recordedAt);
  res.json(readings.map(formatBp));
});

router.post("/bp-readings", async (req, res): Promise<void> => {
  const parsed = CreateBloodPressureReadingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [reading] = await db.insert(bloodPressureReadingsTable).values(parsed.data).returning();
  res.status(201).json(formatBp(reading));
});

router.delete("/bp-readings/:id", async (req, res): Promise<void> => {
  const params = DeleteBloodPressureReadingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(bloodPressureReadingsTable).where(eq(bloodPressureReadingsTable.id, params.data.id));
  res.status(204).send();
});

router.get("/blood-sugar-readings", async (req, res): Promise<void> => {
  const parsed = ListBloodSugarReadingsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const readings = await db
    .select()
    .from(bloodSugarReadingsTable)
    .where(eq(bloodSugarReadingsTable.userId, parsed.data.userId))
    .orderBy(bloodSugarReadingsTable.recordedAt);
  res.json(readings.map(formatSugar));
});

router.post("/blood-sugar-readings", async (req, res): Promise<void> => {
  const parsed = CreateBloodSugarReadingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [reading] = await db.insert(bloodSugarReadingsTable).values(parsed.data).returning();
  res.status(201).json(formatSugar(reading));
});

router.delete("/blood-sugar-readings/:id", async (req, res): Promise<void> => {
  const params = DeleteBloodSugarReadingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(bloodSugarReadingsTable).where(eq(bloodSugarReadingsTable.id, params.data.id));
  res.status(204).send();
});

function formatBp(r: typeof bloodPressureReadingsTable.$inferSelect) {
  return { ...r, recordedAt: r.recordedAt.toISOString() };
}

function formatSugar(r: typeof bloodSugarReadingsTable.$inferSelect) {
  return { ...r, recordedAt: r.recordedAt.toISOString() };
}

export default router;
