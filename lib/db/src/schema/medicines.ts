import { pgTable, serial, text, boolean, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const medicinesTable = pgTable("medicines", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  genericName: text("generic_name").notNull(),
  brandName: text("brand_name").notNull(),
  category: text("category").notNull(),
  drugClass: text("drug_class"),
  dosage: text("dosage"),
  strength: text("strength").notNull(),
  dosageForm: text("dosage_form").notNull(),
  uses: text("uses"),
  sideEffects: text("side_effects"),
  contraindications: text("contraindications"),
  storageConditions: text("storage_conditions"),
  manufacturer: text("manufacturer").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  stockQuantity: integer("stock_quantity").notNull().default(0),
  reorderLevel: integer("reorder_level").notNull().default(10),
  requiresPrescription: boolean("requires_prescription").notNull().default(false),
  expiryDate: text("expiry_date"),
  imageUrl: text("image_url"),
  barcode: text("barcode"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertMedicineSchema = createInsertSchema(medicinesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;
export type Medicine = typeof medicinesTable.$inferSelect;
