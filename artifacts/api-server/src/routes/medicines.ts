import { Router, type IRouter } from "express";
import { eq, ilike, and, lte, gte, sql } from "drizzle-orm";
import { db, medicinesTable } from "@workspace/db";
import {
  CreateMedicineBody,
  UpdateMedicineBody,
  GetMedicineParams,
  UpdateMedicineParams,
  DeleteMedicineParams,
  ListMedicinesQueryParams,
  GetFeaturedMedicinesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/medicines/featured", async (req, res): Promise<void> => {
  const parsed = GetFeaturedMedicinesQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 8) : 8;
  const medicines = await db
    .select()
    .from(medicinesTable)
    .orderBy(sql`RANDOM()`)
    .limit(limit);
  res.json(medicines.map(formatMedicine));
});

router.get("/medicines/low-stock", async (_req, res): Promise<void> => {
  const medicines = await db
    .select()
    .from(medicinesTable)
    .where(lte(medicinesTable.stockQuantity, medicinesTable.reorderLevel));
  res.json(medicines.map(formatMedicine));
});

router.get("/medicines/expiring-soon", async (_req, res): Promise<void> => {
  const ninetyDaysFromNow = new Date();
  ninetyDaysFromNow.setDate(ninetyDaysFromNow.getDate() + 90);
  const dateStr = ninetyDaysFromNow.toISOString().split("T")[0];

  const medicines = await db
    .select()
    .from(medicinesTable)
    .where(
      and(
        sql`${medicinesTable.expiryDate} IS NOT NULL`,
        lte(medicinesTable.expiryDate, dateStr)
      )
    );
  res.json(medicines.map(formatMedicine));
});

router.get("/medicines", async (req, res): Promise<void> => {
  const parsed = ListMedicinesQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  const conditions = [];
  if (params.search) {
    conditions.push(
      sql`(${ilike(medicinesTable.name, `%${params.search}%`)} OR ${ilike(medicinesTable.genericName, `%${params.search}%`)} OR ${ilike(medicinesTable.brandName, `%${params.search}%`)})`
    );
  }
  if (params.category) {
    conditions.push(eq(medicinesTable.category, params.category));
  }
  if (params.requiresPrescription !== undefined) {
    conditions.push(eq(medicinesTable.requiresPrescription, params.requiresPrescription));
  }
  if (params.inStock) {
    conditions.push(gte(medicinesTable.stockQuantity, 1));
  }
  if (params.minPrice !== undefined) {
    conditions.push(gte(sql`${medicinesTable.price}::numeric`, params.minPrice));
  }
  if (params.maxPrice !== undefined) {
    conditions.push(lte(sql`${medicinesTable.price}::numeric`, params.maxPrice));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [countResult] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(medicinesTable)
    .where(whereClause);

  const medicines = await db
    .select()
    .from(medicinesTable)
    .where(whereClause)
    .limit(params.limit ?? 20)
    .offset(params.offset ?? 0)
    .orderBy(medicinesTable.name);

  res.json({
    items: medicines.map(formatMedicine),
    total: countResult?.count ?? 0,
  });
});

router.post("/medicines", async (req, res): Promise<void> => {
  const parsed = CreateMedicineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [medicine] = await db
    .insert(medicinesTable)
    .values(parsed.data)
    .returning();
  res.status(201).json(formatMedicine(medicine));
});

router.get("/medicines/:id", async (req, res): Promise<void> => {
  const params = GetMedicineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [medicine] = await db
    .select()
    .from(medicinesTable)
    .where(eq(medicinesTable.id, params.data.id));
  if (!medicine) {
    res.status(404).json({ error: "Medicine not found" });
    return;
  }
  res.json(formatMedicine(medicine));
});

router.patch("/medicines/:id", async (req, res): Promise<void> => {
  const params = UpdateMedicineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateMedicineBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [medicine] = await db
    .update(medicinesTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(medicinesTable.id, params.data.id))
    .returning();
  if (!medicine) {
    res.status(404).json({ error: "Medicine not found" });
    return;
  }
  res.json(formatMedicine(medicine));
});

router.delete("/medicines/:id", async (req, res): Promise<void> => {
  const params = DeleteMedicineParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [medicine] = await db
    .delete(medicinesTable)
    .where(eq(medicinesTable.id, params.data.id))
    .returning();
  if (!medicine) {
    res.status(404).json({ error: "Medicine not found" });
    return;
  }
  res.sendStatus(204);
});

function formatMedicine(m: typeof medicinesTable.$inferSelect) {
  return {
    ...m,
    price: parseFloat(m.price as unknown as string),
    createdAt: m.createdAt.toISOString(),
    updatedAt: m.updatedAt.toISOString(),
  };
}

export default router;
