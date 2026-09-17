"use client";

import Link from "next/link";
import { useAppStore } from "@/components/app-state-provider";

export default function LocationsPage() {
  const { locations, vehicles } = useAppStore();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Operations map</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Locations</h1>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        {locations.map((location) => {
          const assigned = vehicles.filter((vehicle) => vehicle.locationId === location.id);
          return (
            <Link href={`/locations/${location.id}`} key={location.id} className="card-surface block p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-lg font-semibold text-zinc-900">{location.name}</div>
                  <div className="text-sm text-zinc-500">{location.city}</div>
                </div>
                <div className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1 text-[10px] uppercase tracking-[0.2em] text-zinc-600">{location.manager}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm text-zinc-700">
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Inventory</div><div className="mt-1 font-semibold text-zinc-900">{assigned.length}</div></div>
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Capacity</div><div className="mt-1 font-semibold text-zinc-900">{location.capacity}</div></div>
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Available</div><div className="mt-1 font-semibold text-zinc-900">{assigned.filter((v) => v.status === "AVAILABLE").length}</div></div>
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Ready</div><div className="mt-1 font-semibold text-zinc-900">{assigned.filter((v) => v.status === "READY FOR DELIVERY").length}</div></div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
