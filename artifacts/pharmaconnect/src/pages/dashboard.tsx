import React from "react";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pill, Users, ShoppingCart, FileText, AlertTriangle, TrendingUp, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    { title: "Total Medicines", value: stats?.totalMedicines, icon: Pill, color: "text-blue-500" },
    { title: "Total Users", value: stats?.totalUsers, icon: Users, color: "text-green-500" },
    { title: "Pending Orders", value: stats?.pendingOrders, icon: ShoppingCart, color: "text-amber-500" },
    { title: "Pending Prescriptions", value: stats?.pendingPrescriptions, icon: FileText, color: "text-purple-500" },
    { title: "Total Revenue", value: `$${stats?.totalRevenue?.toLocaleString() ?? 0}`, icon: DollarSign, color: "text-emerald-500" },
    { title: "Low Stock Items", value: stats?.lowStockCount, icon: AlertTriangle, color: "text-red-500" },
    { title: "Expiring Soon", value: stats?.expiringCount, icon: AlertTriangle, color: "text-orange-500" },
    { title: "Monthly Orders", value: stats?.monthlyOrders, icon: TrendingUp, color: "text-cyan-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Overview of your pharmaceutical operations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value !== undefined ? stat.value : "-"}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
