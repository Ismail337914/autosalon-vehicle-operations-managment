"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useAppStore } from "@/components/app-state-provider";

export default function LocationDetailPage({ params }: { params: { id: string } }) {
  const { locations, vehicles } = useAppStore();
  const location = locations.find((item) => item.id === params.id);
  if (!location) return notFound();

  const assignedVehicles = vehicles.filter((vehicle) => vehicle.locationId === location.id);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Location detail</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">{location.name}</h1>
        <p className="mt-1 text-sm text-zinc-500">{location.city} · Demo manager: {location.manager}</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="card-surface p-5">
          <div className="grid grid-cols-2 gap-3 text-sm text-zinc-700">
            <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Capacity</div><div className="mt-2 font-semibold text-zinc-900">{location.capacity}</div></div>
            <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Current inventory</div><div className="mt-2 font-semibold text-zinc-900">{assignedVehicles.length}</div></div>
            <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Available</div><div className="mt-2 font-semibold text-zinc-900">{assignedVehicles.filter((v) => v.status === "AVAILABLE").length}</div></div>
            <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Reserved</div><div className="mt-2 font-semibold text-zinc-900">{assignedVehicles.filter((v) => v.status === "RESERVED").length}</div></div>
            <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Preparation</div><div className="mt-2 font-semibold text-zinc-900">{assignedVehicles.filter((v) => v.status === "PREPARATION").length}</div></div>
            <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">In transit</div><div className="mt-2 font-semibold text-zinc-900">{assignedVehicles.filter((v) => v.status === "IN TRANSIT").length}</div></div>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.2em] text-zinc-500">Inventory</div>
          <div className="space-y-3">
            {assignedVehicles.slice(0, 8).map((vehicle) => (
              <Link key={vehicle.id} href={`/vehicles/${vehicle.id}`} className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div>
                  <div className="font-medium text-zinc-900">{vehicle.brand} {vehicle.model}</div>
                  <div className="text-xs text-zinc-500">{vehicle.demoId}</div>
                </div>
                <div className="text-xs uppercase tracking-[0.18em] text-zinc-500">{vehicle.status}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
