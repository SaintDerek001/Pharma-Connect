import React, { useState } from "react";
import { useListCategories } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Baby, AlertCircle } from "lucide-react";
import { CATEGORY_PREGNANCY_SAFETY, PREGNANCY_CATEGORY_INFO } from "@/lib/pregnancy-safety-data";

export default function PregnancySafety() {
  const { data: categories } = useListCategories();
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const entry = selectedCategory ? CATEGORY_PREGNANCY_SAFETY[selectedCategory] : null;
  const info = entry ? PREGNANCY_CATEGORY_INFO[entry.pregnancyCategory] : null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Baby className="h-7 w-7 text-primary" />
          Pregnancy Medication Safety Checker
        </h1>
        <p className="text-muted-foreground">
          Check general pregnancy-safety guidance by medicine category.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Select a medicine category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="max-w-md" data-testid="select-pregnancy-category">
              <SelectValue placeholder="Choose a category..." />
            </SelectTrigger>
            <SelectContent>
              {(categories ?? []).map((c) => (
                <SelectItem key={c.id} value={c.name} disabled={!CATEGORY_PREGNANCY_SAFETY[c.name]}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {entry && info && (
            <div className="rounded-lg border p-4 space-y-3" data-testid="result-pregnancy-safety">
              <div className="flex items-center gap-3">
                <Badge className={`${info.color} text-white`}>{info.label}</Badge>
                <span className="text-sm text-muted-foreground">{entry.category}</span>
              </div>
              <p className="text-sm">{info.description}</p>
              <p className="text-sm text-muted-foreground">{entry.summary}</p>
            </div>
          )}

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>General guidance only</AlertTitle>
            <AlertDescription>
              Pregnancy risk varies by specific medicine, dose, and trimester. Always confirm with your
              OB-GYN or pharmacist before taking or continuing any medication during pregnancy.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
