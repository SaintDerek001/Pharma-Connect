import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Scale } from "lucide-react";

type Units = "metric" | "imperial";

function classify(bmi: number) {
  if (bmi < 18.5) return { label: "Underweight", color: "bg-blue-500" };
  if (bmi < 25) return { label: "Normal weight", color: "bg-green-500" };
  if (bmi < 30) return { label: "Overweight", color: "bg-yellow-500" };
  return { label: "Obese", color: "bg-red-500" };
}

export default function BmiCalculator() {
  const [units, setUnits] = useState<Units>("metric");
  const [heightCm, setHeightCm] = useState("170");
  const [weightKg, setWeightKg] = useState("70");
  const [heightFt, setHeightFt] = useState("5");
  const [heightIn, setHeightIn] = useState("7");
  const [weightLb, setWeightLb] = useState("154");

  const bmi = useMemo(() => {
    if (units === "metric") {
      const h = parseFloat(heightCm) / 100;
      const w = parseFloat(weightKg);
      if (!h || !w) return null;
      return w / (h * h);
    } else {
      const totalInches = (parseFloat(heightFt) || 0) * 12 + (parseFloat(heightIn) || 0);
      const w = parseFloat(weightLb);
      if (!totalInches || !w) return null;
      return (703 * w) / (totalInches * totalInches);
    }
  }, [units, heightCm, weightKg, heightFt, heightIn, weightLb]);

  const result = bmi ? classify(bmi) : null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Scale className="h-7 w-7 text-primary" />
          BMI Calculator
        </h1>
        <p className="text-muted-foreground">Calculate Body Mass Index from height and weight.</p>
      </div>

      <Card>
        <CardHeader>
          <Tabs value={units} onValueChange={(v) => setUnits(v as Units)}>
            <TabsList>
              <TabsTrigger value="metric" data-testid="tab-metric">Metric (cm/kg)</TabsTrigger>
              <TabsTrigger value="imperial" data-testid="tab-imperial">Imperial (ft/lb)</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="space-y-4">
          {units === "metric" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="height-cm">Height (cm)</Label>
                <Input id="height-cm" type="number" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} data-testid="input-height-cm" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight-kg">Weight (kg)</Label>
                <Input id="weight-kg" type="number" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} data-testid="input-weight-kg" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="height-ft">Height (ft)</Label>
                <Input id="height-ft" type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} data-testid="input-height-ft" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="height-in">Height (in)</Label>
                <Input id="height-in" type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} data-testid="input-height-in" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight-lb">Weight (lb)</Label>
                <Input id="weight-lb" type="number" value={weightLb} onChange={(e) => setWeightLb(e.target.value)} data-testid="input-weight-lb" />
              </div>
            </div>
          )}

          {bmi && result && (
            <div className="rounded-lg border p-4 flex items-center justify-between" data-testid="result-bmi">
              <div>
                <div className="text-sm text-muted-foreground">Your BMI</div>
                <div className="text-3xl font-bold">{bmi.toFixed(1)}</div>
              </div>
              <Badge className={`${result.color} text-white`}>{result.label}</Badge>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            BMI is a general screening tool and does not account for muscle mass, bone density, or overall
            body composition. Consult a pharmacist or doctor for a full health assessment.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
