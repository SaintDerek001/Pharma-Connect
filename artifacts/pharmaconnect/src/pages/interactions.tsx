import React, { useState } from "react";
import { useListMedicines, useCheckDrugInteractions } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Plus, X, Search, ShieldCheck, Activity } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function Interactions() {
  const { data: medicinesData, isLoading: loadingMedicines } = useListMedicines({ limit: 100 });
  const checkMutation = useCheckDrugInteractions();
  
  const [selectedMeds, setSelectedMeds] = useState<{id: number, name: string}[]>([]);
  const [medToAdd, setMedToAdd] = useState<string>("");

  const handleAddMed = () => {
    if (!medToAdd) return;
    const medId = parseInt(medToAdd, 10);
    if (selectedMeds.some(m => m.id === medId)) return;
    
    const med = medicinesData?.items?.find(m => m.id === medId);
    if (med) {
      setSelectedMeds([...selectedMeds, { id: med.id, name: med.name }]);
    }
    setMedToAdd("");
  };

  const handleRemoveMed = (id: number) => {
    setSelectedMeds(selectedMeds.filter(m => m.id !== id));
  };

  const handleCheck = () => {
    if (selectedMeds.length < 2) return;
    checkMutation.mutate({
      data: { medicineIds: selectedMeds.map(m => m.id) }
    });
  };

  const result = checkMutation.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Drug Interactions</h1>
        <p className="text-muted-foreground">Check for potential adverse reactions between medications.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Select Medications</CardTitle>
            <CardDescription>Add 2 or more medicines to check</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Select value={medToAdd} onValueChange={setMedToAdd}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select medicine..." />
                </SelectTrigger>
                <SelectContent>
                  {medicinesData?.items?.map(med => (
                    <SelectItem key={med.id} value={med.id.toString()}>{med.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" onClick={handleAddMed} size="icon" disabled={!medToAdd}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {selectedMeds.length === 0 ? (
                <span className="text-sm text-muted-foreground italic">No medicines selected</span>
              ) : (
                selectedMeds.map(med => (
                  <Badge key={med.id} variant="secondary" className="px-3 py-1 flex items-center gap-1 text-sm bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200">
                    {med.name}
                    <button type="button" onClick={() => handleRemoveMed(med.id)} className="ml-1 hover:text-destructive text-blue-400">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))
              )}
            </div>

            <Button 
              className="w-full mt-4" 
              onClick={handleCheck} 
              disabled={selectedMeds.length < 2 || checkMutation.isPending}
            >
              {checkMutation.isPending ? "Checking..." : "Check Interactions"}
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Analysis Results</CardTitle>
          </CardHeader>
          <CardContent>
            {!result && !checkMutation.isPending && (
              <div className="h-64 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed rounded-lg bg-muted/20">
                <Search className="h-12 w-12 mb-4 text-muted-foreground/50" />
                <p>Select multiple medications and click check to see results.</p>
              </div>
            )}
            
            {checkMutation.isPending && (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            )}

            {result && (
              <div className="space-y-6">
                <div className={`p-4 rounded-lg flex items-center gap-4 ${
                  result.severity === 'safe' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' :
                  result.severity === 'moderate' ? 'bg-amber-50 border border-amber-200 text-amber-800' :
                  'bg-red-50 border border-red-200 text-red-800'
                }`}>
                  {result.severity === 'safe' ? <ShieldCheck className="h-8 w-8 text-emerald-600" /> :
                   result.severity === 'moderate' ? <Activity className="h-8 w-8 text-amber-600" /> :
                   <AlertTriangle className="h-8 w-8 text-red-600" />}
                  <div>
                    <h3 className="font-bold text-lg capitalize">{result.severity} Interaction Profile</h3>
                    <p className="text-sm opacity-90">Based on analysis of {selectedMeds.length} medications</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold border-b pb-2">Interaction Details</h4>
                  {result.pairs.length === 0 ? (
                    <p className="text-emerald-600 font-medium">No known interactions found between selected medications.</p>
                  ) : (
                    result.pairs.map((pair, idx) => (
                      <div key={idx} className="bg-card border rounded-lg p-4 shadow-sm">
                        <div className="flex justify-between items-start mb-2">
                          <div className="font-medium text-primary">
                            {pair.medicine1} <span className="text-muted-foreground font-normal mx-2">+</span> {pair.medicine2}
                          </div>
                          <Badge variant={
                            pair.severity === 'severe' ? 'destructive' :
                            pair.severity === 'moderate' ? 'secondary' : 'outline'
                          } className={pair.severity === 'moderate' ? 'bg-amber-100 text-amber-800 border-amber-200' : ''}>
                            {pair.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-foreground mb-2">{pair.description}</p>
                        {pair.recommendation && (
                          <div className="text-sm bg-muted/50 p-2 rounded text-muted-foreground border border-border">
                            <span className="font-semibold text-foreground text-xs uppercase tracking-wider">Recommendation: </span>
                            {pair.recommendation}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
