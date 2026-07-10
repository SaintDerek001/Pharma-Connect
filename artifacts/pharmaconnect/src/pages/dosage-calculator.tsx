import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Calculator, AlertCircle } from "lucide-react";

export default function DosageCalculator() {
  const [weightKg, setWeightKg] = useState("70");
  const [dosePerKg, setDosePerKg] = useState("10");
  const [frequency, setFrequency] = useState("3");
  const [maxDailyMg, setMaxDailyMg] = useState("");

  const result = useMemo(() => {
    const w = parseFloat(weightKg);
    const d = parseFloat(dosePerKg);
    const f = parseFloat(frequency) || 1;
    if (!w || !d) return null;
    const perDoseMg = w * d;
    const dailyMg = perDoseMg * f;
    const max = parseFloat(maxDailyMg);
    const exceedsMax = max ? dailyMg > max : false;
    return { perDoseMg, dailyMg, exceedsMax };
  }, [weightKg, dosePerKg, frequency, maxDailyMg]);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Calculator className="h-7 w-7 text-primary" />
          Dosage Calculator
        </h1>
        <p className="text-muted-foreground">
          Calculate a weight-based medication dose using mg/kg guidance.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patient & Dosing Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="weight">Patient weight (kg)</Label>
              <Input id="weight" type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} data-testid="input-weight" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dose-per-kg">Dose (mg per kg)</Label>
              <Input id="dose-per-kg" type="number" value={dosePerKg} onChange={(e) => setDosePerKg(e.target.value)} data-testid="input-dose-per-kg" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="frequency">Doses per day</Label>
              <Input id="frequency" type="number" value={frequency} onChange={(e) => setFrequency(e.target.value)} data-testid="input-frequency" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="max-daily">Max daily dose (mg, optional)</Label>
              <Input id="max-daily" type="number" value={maxDailyMg} onChange={(e) => setMaxDailyMg(e.target.value)} data-testid="input-max-daily" />
            </div>
          </div>

          {result && (
            <div className="rounded-lg border p-4 space-y-2" data-testid="result-dosage">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Per dose</span>
                <span className="font-semibold">{result.perDoseMg.toFixed(1)} mg</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total daily dose</span>
                <span className="font-semibold">{result.dailyMg.toFixed(1)} mg/day</span>
              </div>
              {result.exceedsMax && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Exceeds maximum daily dose</AlertTitle>
                  <AlertDescription>
                    This calculated daily dose is above the maximum you entered. Re-check dosing with a
                    pharmacist before administering.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            This calculator provides a general mg/kg estimate only. Always verify dosing against the
            specific medicine's prescribing information and confirm with a licensed pharmacist before
            administering, especially for children.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
