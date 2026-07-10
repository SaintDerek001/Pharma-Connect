import React, { useMemo, useState } from "react";
import { useListMedicines } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Scale, X } from "lucide-react";

const MAX_COMPARE = 3;

const ROWS: { label: string; key: string }[] = [
  { label: "Generic name", key: "genericName" },
  { label: "Brand name", key: "brandName" },
  { label: "Category", key: "category" },
  { label: "Strength", key: "strength" },
  { label: "Dosage form", key: "dosageForm" },
  { label: "Manufacturer", key: "manufacturer" },
  { label: "Price", key: "price" },
  { label: "In stock", key: "stockQuantity" },
  { label: "Requires prescription", key: "requiresPrescription" },
  { label: "Uses", key: "uses" },
  { label: "Side effects", key: "sideEffects" },
  { label: "Contraindications", key: "contraindications" },
];

export default function MedicineCompare() {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const { data, isLoading } = useListMedicines({});
  const medicines = data?.items ?? [];

  const selectedMedicines = useMemo(
    () => selectedIds.map((id) => medicines.find((m) => m.id === id)).filter(Boolean),
    [selectedIds, medicines]
  );

  const addMedicine = (idStr: string) => {
    const id = parseInt(idStr, 10);
    if (!selectedIds.includes(id) && selectedIds.length < MAX_COMPARE) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const removeMedicine = (id: number) => {
    setSelectedIds(selectedIds.filter((s) => s !== id));
  };

  const renderValue = (medicine: any, key: string) => {
    const value = medicine[key];
    if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">—</span>;
    if (typeof value === "boolean") return value ? "Yes" : "No";
    if (key === "price") return `$${Number(value).toFixed(2)}`;
    return String(value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Scale className="h-7 w-7 text-primary" />
          Compare Medicines
        </h1>
        <p className="text-muted-foreground">
          Select up to {MAX_COMPARE} medicines to compare side by side.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add a medicine</CardTitle>
        </CardHeader>
        <CardContent>
          <Select onValueChange={addMedicine} disabled={isLoading || selectedIds.length >= MAX_COMPARE}>
            <SelectTrigger className="max-w-md" data-testid="select-add-medicine">
              <SelectValue placeholder={selectedIds.length >= MAX_COMPARE ? "Maximum reached" : "Choose a medicine..."} />
            </SelectTrigger>
            <SelectContent>
              {medicines
                .filter((m) => !selectedIds.includes(m.id))
                .map((m) => (
                  <SelectItem key={m.id} value={m.id.toString()}>
                    {m.name} ({m.brandName})
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedMedicines.length === 0 ? (
        <p className="text-sm text-muted-foreground">No medicines selected yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" data-testid="table-comparison">
            <thead>
              <tr>
                <th className="text-left p-3 border-b w-40"></th>
                {selectedMedicines.map((m: any) => (
                  <th key={m.id} className="text-left p-3 border-b min-w-[200px]">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold">{m.name}</div>
                        <Badge variant="secondary" className="mt-1">{m.category}</Badge>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => removeMedicine(m.id)} data-testid={`button-remove-${m.id}`}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.key} className="hover:bg-secondary/30">
                  <td className="p-3 border-b text-sm font-medium text-muted-foreground">{row.label}</td>
                  {selectedMedicines.map((m: any) => (
                    <td key={m.id} className="p-3 border-b text-sm align-top">
                      {renderValue(m, row.key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
