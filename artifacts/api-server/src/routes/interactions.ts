import { Router, type IRouter } from "express";
import { inArray } from "drizzle-orm";
import { db, medicinesTable } from "@workspace/db";
import { CheckDrugInteractionsBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/medicines/check-interactions", async (req, res): Promise<void> => {
  const parsed = CheckDrugInteractionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { medicineIds } = parsed.data;
  if (medicineIds.length < 2) {
    res.status(400).json({ error: "At least two medicines are required" });
    return;
  }

  const medicines = await db
    .select({ id: medicinesTable.id, name: medicinesTable.name, drugClass: medicinesTable.drugClass, category: medicinesTable.category })
    .from(medicinesTable)
    .where(inArray(medicinesTable.id, medicineIds));

  // Simulate drug interaction logic based on drug classes
  const pairs = [];
  let overallSeverity: "safe" | "moderate" | "severe" = "safe";

  for (let i = 0; i < medicines.length; i++) {
    for (let j = i + 1; j < medicines.length; j++) {
      const m1 = medicines[i];
      const m2 = medicines[j];
      const interaction = checkInteraction(m1, m2);
      pairs.push(interaction);
      if (interaction.severity === "severe") overallSeverity = "severe";
      else if (interaction.severity === "moderate" && overallSeverity !== "severe") {
        overallSeverity = "moderate";
      }
    }
  }

  res.json({ severity: overallSeverity, pairs });
});

function checkInteraction(
  m1: { name: string; drugClass: string | null; category: string },
  m2: { name: string; drugClass: string | null; category: string }
): { medicine1: string; medicine2: string; severity: "safe" | "moderate" | "severe"; description: string; recommendation: string } {
  const c1 = (m1.drugClass ?? m1.category).toLowerCase();
  const c2 = (m2.drugClass ?? m2.category).toLowerCase();

  // Antibiotic + antifungal — moderate
  if ((c1.includes("antibiotic") && c2.includes("antifungal")) || (c2.includes("antibiotic") && c1.includes("antifungal"))) {
    return {
      medicine1: m1.name, medicine2: m2.name, severity: "moderate",
      description: "Antibiotics may reduce the effectiveness of some antifungals.",
      recommendation: "Monitor therapy closely. Consider adjusting dosages.",
    };
  }
  // Blood thinners + analgesics — severe
  if ((c1.includes("anticoagulant") && c2.includes("analgesic")) || (c2.includes("anticoagulant") && c1.includes("analgesic"))) {
    return {
      medicine1: m1.name, medicine2: m2.name, severity: "severe",
      description: "Anticoagulants combined with analgesics significantly increase bleeding risk.",
      recommendation: "Avoid combination. Consult physician immediately.",
    };
  }
  // Same category — moderate warning
  if (m1.category === m2.category) {
    return {
      medicine1: m1.name, medicine2: m2.name, severity: "moderate",
      description: `Both medicines belong to the ${m1.category} category. Additive effects may occur.`,
      recommendation: "Use caution. Monitor for enhanced effects and potential toxicity.",
    };
  }
  // Default — safe
  return {
    medicine1: m1.name, medicine2: m2.name, severity: "safe",
    description: "No known significant interaction between these medicines.",
    recommendation: "Safe to use together. Follow prescribed dosages.",
  };
}

export default router;
