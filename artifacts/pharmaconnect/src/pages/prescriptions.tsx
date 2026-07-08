import React from "react";
import { useListPrescriptions, useUpdatePrescription, getListPrescriptionsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export default function Prescriptions() {
  const { data, isLoading } = useListPrescriptions();
  const updateMutation = useUpdatePrescription();
  const queryClient = useQueryClient();

  const handleUpdateStatus = (id: number, status: 'verified' | 'rejected') => {
    updateMutation.mutate(
      { id, data: { status } },
      {
        onSuccess: () => {
          toast.success(`Prescription ${status} successfully`);
          queryClient.invalidateQueries({ queryKey: getListPrescriptionsQueryKey() });
        },
        onError: () => {
          toast.error("Failed to update prescription status");
        }
      }
    );
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending': return <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">Pending</Badge>;
      case 'verified': return <Badge className="bg-emerald-500 hover:bg-emerald-600 text-white">Verified</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      case 'dispensed': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Dispensed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
        <p className="text-muted-foreground">Manage and verify patient prescriptions.</p>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Medicines</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[120px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-[100px] ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : data?.map((rx) => (
              <TableRow key={rx.id}>
                <TableCell className="font-medium">#{rx.id}</TableCell>
                <TableCell>{rx.patientName}</TableCell>
                <TableCell>{rx.doctorName || "-"}</TableCell>
                <TableCell className="max-w-[200px] truncate">{rx.medicines || "-"}</TableCell>
                <TableCell>{getStatusBadge(rx.status)}</TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {new Date(rx.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="text-right">
                  {rx.status === 'pending' && (
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" className="text-emerald-600 border-emerald-200 hover:bg-emerald-50" onClick={() => handleUpdateStatus(rx.id, 'verified')}>
                        <CheckCircle className="h-4 w-4 mr-1" /> Verify
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleUpdateStatus(rx.id, 'rejected')}>
                        <XCircle className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </div>
                  )}
                  {rx.status !== 'pending' && (
                    <span className="text-xs text-muted-foreground">No actions</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
