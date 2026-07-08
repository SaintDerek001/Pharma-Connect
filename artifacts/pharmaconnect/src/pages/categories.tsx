import React from "react";
import { useListCategories } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, ShieldAlert, HeartPulse, Droplet, Pill, Zap, Thermometer, Flower2 } from "lucide-react";
import { Link } from "wouter";

export default function Categories() {
  const { data: categories, isLoading } = useListCategories();

  // Helper to map icon names to actual Lucide icons for the visual grid
  const getIcon = (iconName: string | null | undefined) => {
    const props = { className: "h-8 w-8 text-primary" };
    switch(iconName) {
      case 'shield-alert': return <ShieldAlert {...props} />;
      case 'heart-pulse': return <HeartPulse {...props} />;
      case 'droplet': return <Droplet {...props} />;
      case 'pill': return <Pill {...props} />;
      case 'zap': return <Zap {...props} />;
      case 'thermometer': return <Thermometer {...props} />;
      case 'flower-2': return <Flower2 {...props} />;
      default: return <Activity {...props} />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Medicine Categories</h1>
        <p className="text-muted-foreground">Browse catalog by therapeutic classes.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {isLoading ? (
          [...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))
        ) : (
          categories?.map((cat) => (
            <Link key={cat.id} href={`/medicines?category=${encodeURIComponent(cat.name)}`}>
              <Card className="h-full hover:shadow-md transition-all hover:border-primary/50 cursor-pointer group">
                <CardHeader className="pb-2">
                  <div className="mb-4 h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    {getIcon(cat.iconName)}
                  </div>
                  <CardTitle className="text-xl">{cat.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {cat.description || "Various medications and treatments for this therapeutic class."}
                  </p>
                  <div className="text-sm font-semibold text-primary">
                    {cat.medicineCount} products →
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
