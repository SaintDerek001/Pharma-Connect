import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, prescriptionsTable } from "@workspace/db";
import {
  CreatePrescriptionBody,
  UpdatePrescriptionBody,
  GetPrescriptionParams,
  UpdatePrescriptionParams,
  ListPrescriptionsQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/prescriptions", async (req, res): Promise<void> => {
  const parsed = ListPrescriptionsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let query = db.select().from(prescriptionsTable).$dynamic();
  const conditions = [];
  if (params.status) conditions.push(eq(prescriptionsTable.status, params.status));
  if (params.userId) conditions.push(eq(prescriptionsTable.patientId, params.userId));

  if (conditions.length > 0) {
    const { and } = await import("drizzle-orm");
    query = query.where(and(...conditions));
  }

  const prescriptions = await query.orderBy(prescriptionsTable.createdAt);
  res.json(prescriptions.map(formatPrescription));
});

router.post("/prescriptions", async (req, res): Promise<void> => {
  const parsed = CreatePrescriptionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [prescription] = await db
    .insert(prescriptionsTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(formatPrescription(prescription));
});

router.get("/prescriptions/:id", async (req, res): Promise<void> => {
  const params = GetPrescriptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [prescription] = await db
    .select()
    .from(prescriptionsTable)
    .where(eq(prescriptionsTable.id, params.data.id));
  if (!prescription) {
    res.status(404).json({ error: "Prescription not found" });
    return;
  }
  res.json(formatPrescription(prescription));
});

router.patch("/prescriptions/:id", async (req, res): Promise<void> => {
  const params = UpdatePrescriptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePrescriptionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [prescription] = await db
    .update(prescriptionsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(prescriptionsTable.id, params.data.id))
    .returning();
  if (!prescription) {
    res.status(404).json({ error: "Prescription not found" });
    return;
  }
  res.json(formatPrescription(prescription));
});

function formatPrescription(p: typeof prescriptionsTable.$inferSelect) {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export default router;
