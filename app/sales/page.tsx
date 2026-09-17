"use client";

import Link from "next/link";
import { useAppStore } from "@/components/app-state-provider";
import { formatCurrency } from "@/lib/utils";

const saleStages = ["AVAILABLE", "RESERVED", "CONTRACT", "PAYMENT", "READY FOR DELIVERY", "DELIVERED"] as const;

export default function SalesPage() {
  const { sales, vehicles, teamMembers } = useAppStore();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Dealership sales</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Sales</h1>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {saleStages.map((stage) => {
          const items = sales.filter((sale) => sale.status === stage || (stage === "AVAILABLE" && sale.status === "AVAILABLE"));
          return (
            <div key={stage} className="card-surface p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-700">{stage}</div>
                <div className="text-xs text-zinc-500">{items.length}</div>
              </div>
              <div className="space-y-3">
                {items.map((sale) => {
                  const vehicle = vehicles.find((item) => item.id === sale.vehicleId);
                  const salesperson = teamMembers.find((member) => member.id === sale.salespersonId);
                  return (
                    <div key={sale.id} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-medium text-zinc-900">{vehicle?.brand} {vehicle?.model}</div>
                        <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">{sale.customerId}</span>
                      </div>
                      <div className="mt-2 text-xs text-zinc-500">Salesperson: {salesperson?.name ?? "Unassigned"}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-semibold text-zinc-900">{formatCurrency(sale.value)}</span>
                        <span className="text-xs text-zinc-500">{sale.daysInStage} days</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
