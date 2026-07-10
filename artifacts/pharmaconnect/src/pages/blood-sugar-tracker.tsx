import React, { useState } from "react";
import { useListBloodSugarReadings, useCreateBloodSugarReading, useDeleteBloodSugarReading } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { Droplet, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CURRENT_USER_ID = 4;

const MEAL_CONTEXTS = [
  { value: "fasting", label: "Fasting" },
  { value: "before_meal", label: "Before Meal" },
  { value: "after_meal", label: "After Meal" },
  { value: "bedtime", label: "Bedtime" },
  { value: "random", label: "Random" },
];

function classifyGlucose(mgDl: number, context: string) {
  const isFastingLike = context === "fasting" || context === "before_meal";
  if (isFastingLike) {
    if (mgDl < 70) return { label: "Low", color: "bg-blue-500" };
    if (mgDl <= 99) return { label: "Normal", color: "bg-green-500" };
    if (mgDl <= 125) return { label: "Prediabetic", color: "bg-yellow-500" };
    return { label: "High", color: "bg-red-500" };
  }
  if (mgDl < 70) return { label: "Low", color: "bg-blue-500" };
  if (mgDl <= 140) return { label: "Normal", color: "bg-green-500" };
  if (mgDl <= 199) return { label: "Elevated", color: "bg-yellow-500" };
  return { label: "High", color: "bg-red-500" };
}

export default function BloodSugarTracker() {
  const { toast } = useToast();
  const { data: readings, isLoading } = useListBloodSugarReadings({ userId: CURRENT_USER_ID });
  const createMutation = useCreateBloodSugarReading();
  const deleteMutation = useDeleteBloodSugarReading();

  const [glucose, setGlucose] = useState("");
  const [mealContext, setMealContext] = useState("fasting");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(glucose);
    if (!val) return;
    createMutation.mutate(
      {
        data: {
          userId: CURRENT_USER_ID,
          glucoseMgDl: val,
          mealContext: mealContext as any,
          notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Reading logged" });
          setGlucose("");
          setNotes("");
        },
      }
    );
  };

  const chartData = (readings ?? []).map((r) => ({
    date: new Date(r.recordedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    glucose: r.glucoseMgDl,
  }));

  const sorted = [...(readings ?? [])].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Droplet className="h-7 w-7 text-primary" />
          Blood Sugar Tracker
        </h1>
        <p className="text-muted-foreground">Log and monitor your blood glucose levels over time.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Log a Reading</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="glucose">Glucose (mg/dL)</Label>
                <Input id="glucose" data-testid="input-glucose" type="number" value={glucose} onChange={(e) => setGlucose(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label>Context</Label>
                <Select value={mealContext} onValueChange={setMealContext}>
                  <SelectTrigger data-testid="select-meal-context">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MEAL_CONTEXTS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea id="notes" data-testid="input-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-log-glucose">
                {createMutation.isPending ? "Saving..." : "Log Reading"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Trend</CardTitle>
            <CardDescription>Glucose readings over time (mg/dL)</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="w-full h-[280px]" />
            ) : chartData.length === 0 ? (
              <p className="text-sm text-muted-foreground py-10 text-center">No readings logged yet.</p>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="date" />
                    <YAxis domain={[40, 300]} />
                    <Tooltip />
                    <ReferenceLine y={100} stroke="#22c55e" strokeDasharray="4 4" />
                    <ReferenceLine y={126} stroke="#ef4444" strokeDasharray="4 4" />
                    <Line type="monotone" dataKey="glucose" stroke="#f59e0b" strokeWidth={2} name="Glucose (mg/dL)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="w-full h-[150px]" />
          ) : sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No readings yet.</p>
          ) : (
            <div className="space-y-2">
              {sorted.map((r) => {
                const status = classifyGlucose(r.glucoseMgDl, r.mealContext);
                const contextLabel = MEAL_CONTEXTS.find((c) => c.value === r.mealContext)?.label ?? r.mealContext;
                return (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border p-3" data-testid={`row-glucose-${r.id}`}>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">{r.glucoseMgDl} mg/dL</span>
                      <span className="text-sm text-muted-foreground">{contextLabel}</span>
                      <Badge className={`${status.color} text-white`}>{status.label}</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {new Date(r.recordedAt).toLocaleString()}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-delete-glucose-${r.id}`}
                        onClick={() => deleteMutation.mutate({ id: r.id })}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
