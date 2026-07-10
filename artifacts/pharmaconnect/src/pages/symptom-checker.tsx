import React, { useMemo, useState } from "react";
import { Link } from "wouter";
import { useListCategories } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Stethoscope, AlertCircle, RotateCcw } from "lucide-react";
import { SYMPTOMS, getSuggestedCategories } from "@/lib/symptom-data";

export default function SymptomChecker() {
  const [selected, setSelected] = useState<string[]>([]);
  const { data: categories } = useListCategories();

  const suggestions = useMemo(() => getSuggestedCategories(selected), [selected]);

  const toggleSymptom = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const reset = () => setSelected([]);

  const categoryMeta = (name: string) => categories?.find((c) => c.name === name);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Stethoscope className="h-7 w-7 text-primary" />
            Symptom Checker
          </h1>
          <p className="text-muted-foreground">
            Select what you're experiencing to see which medicine categories a pharmacist may recommend.
          </p>
        </div>
        {selected.length > 0 && (
          <Button variant="outline" size="sm" onClick={reset} data-testid="button-reset-symptoms">
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>What are you feeling?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SYMPTOMS.map((symptom) => (
                <label
                  key={symptom.id}
                  htmlFor={`symptom-${symptom.id}`}
                  className="flex items-center gap-3 rounded-md border p-3 cursor-pointer hover:bg-secondary/50 transition-colors"
                  data-testid={`label-symptom-${symptom.id}`}
                >
                  <Checkbox
                    id={`symptom-${symptom.id}`}
                    checked={selected.includes(symptom.id)}
                    onCheckedChange={() => toggleSymptom(symptom.id)}
                    data-testid={`checkbox-symptom-${symptom.id}`}
                  />
                  <span className="text-sm">{symptom.label}</span>
                </label>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Suggested Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selected.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Select one or more symptoms to see suggestions.
                </p>
              ) : suggestions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No matching category found for the selected symptoms.
                </p>
              ) : (
                suggestions.map((s) => {
                  const meta = categoryMeta(s.name);
                  return (
                    <Link
                      key={s.name}
                      href={`/medicines?category=${encodeURIComponent(s.name)}`}
                      data-testid={`link-category-${s.name}`}
                    >
                      <div className="flex items-center justify-between rounded-md border p-3 hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer">
                        <div>
                          <div className="font-medium">{s.name}</div>
                          {meta && (
                            <div className="text-xs text-muted-foreground">
                              {meta.medicineCount} products
                            </div>
                          )}
                        </div>
                        <Badge variant="secondary">{s.count} match{s.count > 1 ? "es" : ""}</Badge>
                      </div>
                    </Link>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Not a diagnosis</AlertTitle>
            <AlertDescription>
              This tool only points you toward a relevant medicine category. Always confirm with a
              licensed pharmacist or doctor before starting any treatment — use the Chat feature to
              reach one directly.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </div>
  );
}
