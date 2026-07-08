import React, { useState } from "react";
import { useListMedicines } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Search, Filter, Pill } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Medicines() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListMedicines({ search: search || undefined });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medicines</h1>
          <p className="text-muted-foreground">Browse and search the catalog.</p>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search medicines by name or brand..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {data?.items?.map((medicine) => (
            <Link key={medicine.id} href={`/medicines/${medicine.id}`}>
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge variant="outline">{medicine.category}</Badge>
                    {medicine.requiresPrescription && (
                      <Badge variant="secondary" className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200">Rx</Badge>
                    )}
                  </div>
                  <CardTitle className="mt-4 text-xl">{medicine.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{medicine.genericName}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm">
                    <Pill className="h-4 w-4 text-muted-foreground" />
                    <span>{medicine.strength} • {medicine.dosageForm}</span>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center border-t pt-4">
                  <div className="font-bold text-lg">${medicine.price.toFixed(2)}</div>
                  <Badge variant={medicine.stockQuantity > 0 ? "default" : "destructive"}>
                    {medicine.stockQuantity > 0 ? "In Stock" : "Out of Stock"}
                  </Badge>
                </CardFooter>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
