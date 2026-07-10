export interface Symptom {
  id: string;
  label: string;
  categories: string[];
}

export const SYMPTOMS: Symptom[] = [
  { id: "headache", label: "Headache", categories: ["Analgesics"] },
  { id: "muscle-pain", label: "Muscle or joint pain", categories: ["Analgesics"] },
  { id: "fever", label: "Fever", categories: ["Analgesics"] },
  { id: "sore-throat-infection", label: "Sore throat with infection signs", categories: ["Antibiotics"] },
  { id: "persistent-cough", label: "Persistent cough with mucus", categories: ["Antibiotics"] },
  { id: "urinary-symptoms", label: "Burning or painful urination", categories: ["Antibiotics"] },
  { id: "excessive-thirst", label: "Excessive thirst or frequent urination", categories: ["Antidiabetics"] },
  { id: "fatigue-blood-sugar", label: "Unexplained fatigue and blurred vision", categories: ["Antidiabetics"] },
  { id: "skin-rash-itch", label: "Itchy, scaly skin rash", categories: ["Antifungals"] },
  { id: "nail-discoloration", label: "Discolored or thickened nails", categories: ["Antifungals"] },
  { id: "sneezing-runny-nose", label: "Sneezing and runny nose", categories: ["Antihistamines"] },
  { id: "itchy-watery-eyes", label: "Itchy or watery eyes", categories: ["Antihistamines"] },
  { id: "hives", label: "Hives or allergic skin reaction", categories: ["Antihistamines"] },
  { id: "high-blood-pressure", label: "High blood pressure readings", categories: ["Antihypertensives"] },
  { id: "chest-tightness", label: "Chest tightness or palpitations", categories: ["Antihypertensives"] },
  { id: "fever-chills-travel", label: "Fever and chills after travel to a malaria-risk area", categories: ["Antimalarials"] },
  { id: "low-energy", label: "Low energy or general weakness", categories: ["Vitamins"] },
  { id: "hair-nail-brittleness", label: "Brittle hair or nails", categories: ["Vitamins"] },
];

export function getSuggestedCategories(selectedSymptomIds: string[]): { name: string; count: number }[] {
  const tally = new Map<string, number>();
  for (const symptom of SYMPTOMS) {
    if (!selectedSymptomIds.includes(symptom.id)) continue;
    for (const category of symptom.categories) {
      tally.set(category, (tally.get(category) ?? 0) + 1);
    }
  }
  return Array.from(tally.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}
