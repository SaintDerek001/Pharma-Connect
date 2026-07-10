export type PregnancyCategory = "A" | "B" | "C" | "D" | "X";

export interface PregnancySafetyEntry {
  category: string;
  pregnancyCategory: PregnancyCategory;
  summary: string;
}

export const PREGNANCY_CATEGORY_INFO: Record<PregnancyCategory, { label: string; color: string; description: string }> = {
  A: {
    label: "Category A",
    color: "bg-green-500",
    description: "Studies show no risk to the fetus. Generally considered safe.",
  },
  B: {
    label: "Category B",
    color: "bg-green-600",
    description: "No evidence of risk in humans. Generally considered safe under guidance.",
  },
  C: {
    label: "Category C",
    color: "bg-yellow-500",
    description: "Risk cannot be ruled out. Use only if benefit justifies potential risk.",
  },
  D: {
    label: "Category D",
    color: "bg-orange-500",
    description: "Evidence of risk exists. Use only in serious or life-threatening situations.",
  },
  X: {
    label: "Category X",
    color: "bg-red-600",
    description: "Contraindicated in pregnancy. Risk clearly outweighs any benefit.",
  },
};

export const CATEGORY_PREGNANCY_SAFETY: Record<string, PregnancySafetyEntry> = {
  Analgesics: {
    category: "Analgesics",
    pregnancyCategory: "C",
    summary:
      "Acetaminophen is generally preferred; NSAIDs (ibuprofen, aspirin) should be avoided, especially in the third trimester.",
  },
  Antibiotics: {
    category: "Antibiotics",
    pregnancyCategory: "B",
    summary:
      "Many penicillins and cephalosporins are considered safe; tetracyclines and fluoroquinolones should be avoided.",
  },
  Antidiabetics: {
    category: "Antidiabetics",
    pregnancyCategory: "C",
    summary:
      "Insulin is the preferred treatment for diabetes in pregnancy; some oral agents like metformin may be used under supervision.",
  },
  Antifungals: {
    category: "Antifungals",
    pregnancyCategory: "C",
    summary:
      "Topical antifungals are generally safer than oral; some oral antifungals are associated with birth defects and should be avoided.",
  },
  Antihistamines: {
    category: "Antihistamines",
    pregnancyCategory: "B",
    summary:
      "Older antihistamines such as diphenhydramine and loratadine are commonly used, but should still be confirmed with a provider.",
  },
  Antihypertensives: {
    category: "Antihypertensives",
    pregnancyCategory: "D",
    summary:
      "ACE inhibitors and ARBs are contraindicated; methyldopa and labetalol are typically preferred alternatives during pregnancy.",
  },
  Antimalarials: {
    category: "Antimalarials",
    pregnancyCategory: "C",
    summary:
      "Some antimalarials are used with caution under medical supervision; risk/benefit must be assessed per trimester.",
  },
  Vitamins: {
    category: "Vitamins",
    pregnancyCategory: "A",
    summary:
      "Prenatal vitamins, folic acid, and iron are recommended and beneficial during pregnancy at appropriate doses.",
  },
};
