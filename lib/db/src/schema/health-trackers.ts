import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const bloodPressureReadingsTable = pgTable("blood_pressure_readings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  systolic: integer("systolic").notNull(),
  diastolic: integer("diastolic").notNull(),
  pulse: integer("pulse"),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const bloodSugarReadingsTable = pgTable("blood_sugar_readings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  glucoseMgDl: integer("glucose_mg_dl").notNull(),
  mealContext: text("meal_context").notNull(),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertBloodPressureReadingSchema = createInsertSchema(bloodPressureReadingsTable).omit({ id: true, recordedAt: true });
export type InsertBloodPressureReading = z.infer<typeof insertBloodPressureReadingSchema>;
export type BloodPressureReading = typeof bloodPressureReadingsTable.$inferSelect;

export const insertBloodSugarReadingSchema = createInsertSchema(bloodSugarReadingsTable).omit({ id: true, recordedAt: true });
export type InsertBloodSugarReading = z.infer<typeof insertBloodSugarReadingSchema>;
export type BloodSugarReading = typeof bloodSugarReadingsTable.$inferSelect;
