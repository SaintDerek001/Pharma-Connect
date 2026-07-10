import React, { useState } from "react";
import { useListBloodPressureReadings, useCreateBloodPressureReading, useDeleteBloodPressureReading } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Activity, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CURRENT_USER_ID = 4;

function classifyBp(systolic: number, diastolic: number) {
  if (systolic < 90 || diastolic < 60) return { label: "Low", color: "bg-blue-500" };
  if (systolic < 120 && diastolic < 80) return { label: "Normal", color: "bg-green-500" };
  if (systolic < 130 && diastolic < 80) return { label: "Elevated", color: "bg-yellow-500" };
  if (systolic < 140 || diastolic < 90) return { label: "High (Stage 1)", color: "bg-orange-500" };
  if (systolic < 180 || diastolic < 120) return { label: "High (Stage 2)", color: "bg-red-500" };
  return { label: "Hypertensive Crisis", color: "bg-red-700" };
}

export default function BloodPressureTracker() {
  const { toast } = useToast();
  const { data: readings, isLoading } = useListBloodPressureReadings({ userId: CURRENT_USER_ID });
  const createMutation = useCreateBloodPressureReading();
  const deleteMutation = useDeleteBloodPressureReading();

  const [systolic, setSystolic] = useState("");
  const [diastolic, setDiastolic] = useState("");
  const [pulse, setPulse] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sys = parseInt(systolic);
    const dia = parseInt(diastolic);
    if (!sys || !dia) return;
    createMutation.mutate(
      {
        data: {
          userId: CURRENT_USER_ID,
          systolic: sys,
          diastolic: dia,
          pulse: pulse ? parseInt(pulse) : undefined,
          notes: notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast({ title: "Reading logged" });
          setSystolic("");
          setDiastolic("");
          setPulse("");
          setNotes("");
        },
      }
    );
  };

  const chartData = (readings ?? []).map((r) => ({
    date: new Date(r.recordedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    systolic: r.systolic,
    diastolic: r.diastolic,
  }));

  const sorted = [...(readings ?? [])].sort(
    (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Activity className="h-7 w-7 text-primary" />
          Blood Pressure Tracker
        </h1>
        <p className="text-muted-foreground">Log and monitor your blood pressure readings over time.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Log a Reading</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="systolic">Systolic</Label>
                  <Input id="systolic" data-testid="input-systolic" type="number" value={systolic} onChange={(e) => setSystolic(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="diastolic">Diastolic</Label>
                  <Input id="diastolic" data-testid="input-diastolic" type="number" value={diastolic} onChange={(e) => setDiastolic(e.target.value)} required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pulse">Pulse (optional)</Label>
                <Input id="pulse" data-testid="input-pulse" type="number" value={pulse} onChange={(e) => setPulse(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea id="notes" data-testid="input-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending} data-testid="button-log-bp">
                {createMutation.isPending ? "Saving..." : "Log Reading"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Trend</CardTitle>
            <CardDescription>Systolic vs. diastolic over time</CardDescription>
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
                    <YAxis domain={[40, 200]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={2} name="Systolic" />
                    <Line type="monotone" dataKey="diastolic" stroke="#3b82f6" strokeWidth={2} name="Diastolic" />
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
                const status = classifyBp(r.systolic, r.diastolic);
                return (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border p-3" data-testid={`row-bp-${r.id}`}>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold">
                        {r.systolic}/{r.diastolic} mmHg
                      </span>
                      {r.pulse ? <span className="text-sm text-muted-foreground">Pulse: {r.pulse}</span> : null}
                      <Badge className={`${status.color} text-white`}>{status.label}</Badge>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {new Date(r.recordedAt).toLocaleString()}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        data-testid={`button-delete-bp-${r.id}`}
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
