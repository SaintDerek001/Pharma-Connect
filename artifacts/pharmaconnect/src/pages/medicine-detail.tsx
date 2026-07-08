import React from "react";
import { useGetMedicine } from "@workspace/api-client-react";
import { useParams, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, AlertCircle, Info, Beaker, Factory } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function MedicineDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { data: medicine, isLoading } = useGetMedicine(id);

  if (isLoading) {
    return (
      <div className="space-y-6">
         <Skeleton className="h-10 w-32 mb-6" />
         <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!medicine) {
    return <div>Medicine not found</div>;
  }

  return (
    <div className="space-y-6">
      <Link href="/medicines" className="inline-flex items-center text-sm text-primary hover:underline">
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Medicines
      </Link>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        <div className="flex-1 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="outline" className="text-sm">{medicine.category}</Badge>
              {medicine.requiresPrescription && <Badge variant="destructive">Prescription Required</Badge>}
            </div>
            <h1 className="text-4xl font-bold tracking-tight">{medicine.name}</h1>
            <p className="text-xl text-muted-foreground mt-2">{medicine.genericName} • {medicine.brandName}</p>
          </div>

          <div className="flex items-center gap-4 text-2xl font-bold">
            ${medicine.price.toFixed(2)}
            <Badge variant={medicine.stockQuantity > 0 ? "default" : "destructive"} className="text-sm px-3 py-1">
              {medicine.stockQuantity > 0 ? `${medicine.stockQuantity} in stock` : "Out of stock"}
            </Badge>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Form</div>
                <div className="font-medium">{medicine.dosageForm}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Strength</div>
                <div className="font-medium">{medicine.strength}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Drug Class</div>
                <div className="font-medium">{medicine.drugClass || "-"}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                  <Factory className="h-4 w-4" /> Manufacturer
                </div>
                <div className="font-medium">{medicine.manufacturer}</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Info className="h-5 w-5 text-primary" /> Uses & Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-1">Common Uses</h4>
              <p className="text-muted-foreground text-sm">{medicine.uses || "Not specified"}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Storage Conditions</h4>
              <p className="text-muted-foreground text-sm">{medicine.storageConditions || "Store at room temperature"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 dark:border-amber-900/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg text-amber-700 dark:text-amber-500">
              <AlertCircle className="h-5 w-5" /> Safety Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-1">Side Effects</h4>
              <p className="text-muted-foreground text-sm">{medicine.sideEffects || "None documented"}</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Contraindications</h4>
              <p className="text-muted-foreground text-sm">{medicine.contraindications || "None documented"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
