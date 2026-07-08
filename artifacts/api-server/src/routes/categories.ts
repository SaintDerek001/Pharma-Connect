import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { db, categoriesTable, medicinesTable } from "@workspace/db";
import { CreateCategoryBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/categories", async (_req, res): Promise<void> => {
  const categories = await db
    .select({
      id: categoriesTable.id,
      name: categoriesTable.name,
      slug: categoriesTable.slug,
      description: categoriesTable.description,
      iconName: categoriesTable.iconName,
      medicineCount: sql<number>`(SELECT COUNT(*) FROM medicines WHERE medicines.category = categories.name)::int`,
    })
    .from(categoriesTable)
    .orderBy(categoriesTable.name);
  res.json(categories);
});

router.post("/categories", async (req, res): Promise<void> => {
  const parsed = CreateCategoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [category] = await db
    .insert(categoriesTable)
    .values(parsed.data)
    .returning();
  res.status(201).json({
    ...category,
    medicineCount: 0,
  });
});

export default router;
