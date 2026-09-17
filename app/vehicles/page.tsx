"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Download, Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { useAppStore } from "@/components/app-state-provider";
import type { Vehicle, VehicleStatus } from "@/data/types";
import { formatCurrency, formatDate, statusTone } from "@/lib/utils";

const allStatus = [
  "SOURCING",
  "PURCHASED",
  "READY FOR TRANSPORT",
  "IN TRANSIT",
  "CUSTOMS",
  "ARRIVED",
  "INSPECTION",
  "PREPARATION",
  "AVAILABLE",
  "RESERVED",
  "CONTRACT",
  "PAYMENT",
  "READY FOR DELIVERY",
  "DELIVERED",
  "BLOCKED",
  "REPAIR",
] as const;

export default function VehiclesPage() {
  const { vehicles, locations, teamMembers } = useAppStore();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [location, setLocation] = useState("all");
  const [brand, setBrand] = useState("all");
  const [showModal, setShowModal] = useState(false);

  const filteredVehicles = useMemo(() => {
    const keyword = search.toLowerCase();
    return vehicles.filter((vehicle) => {
      const matchesSearch =
        !keyword ||
        [vehicle.brand, vehicle.model, vehicle.demoId, vehicle.vin]
          .join(" ")
          .toLowerCase()
          .includes(keyword);
      const matchesStatus = status === "all" || vehicle.status === status;
      const matchesLocation = location === "all" || vehicle.locationId === location;
      const matchesBrand = brand === "all" || vehicle.brand === brand;
      return matchesSearch && matchesStatus && matchesLocation && matchesBrand;
    });
  }, [brand, location, search, status, vehicles]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Vehicle operations</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">Vehicles</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white"
          >
            <Plus className="h-4 w-4" />
            Add Vehicle
          </button>
        </div>
      </div>

      <div className="card-surface p-4">
        <div className="grid gap-3 md:grid-cols-5">
          <div className="md:col-span-2 relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 text-sm outline-none focus:border-zinc-400"
              placeholder="Search vehicle, demo ID, VIN"
            />
          </div>
          <select value={brand} onChange={(e) => setBrand(e.target.value)} className="h-10 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm">
            <option value="all">All brands</option>
            {Array.from(new Set(vehicles.map((item) => item.brand))).map((brandName) => (
              <option key={brandName} value={brandName}>{brandName}</option>
            ))}
          </select>
          <select value={location} onChange={(e) => setLocation(e.target.value)} className="h-10 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm">
            <option value="all">All locations</option>
            {locations.map((locationItem) => (
              <option key={locationItem.id} value={locationItem.id}>{locationItem.name}</option>
            ))}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm">
            <option value="all">All statuses</option>
            {allStatus.map((nextStatus) => (
              <option key={nextStatus} value={nextStatus}>{nextStatus}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-zinc-50 text-xs uppercase tracking-[0.2em] text-zinc-500">
              <tr>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">Mileage</th>
                <th className="px-4 py-3">VIN / Demo ID</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Salesperson</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-zinc-500">
                    No vehicles match your filters.
                    <div className="mt-3 flex justify-center">
                      <button onClick={() => { setSearch(""); setBrand("all"); setStatus("all"); setLocation("all"); }} className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm">
                        Clear filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((vehicle) => {
                  const location = locations.find((item) => item.id === vehicle.locationId);
                  const salesperson = teamMembers.find((member) => member.id === vehicle.salespersonId);
                  return (
                    <tr key={vehicle.id} className="border-t border-zinc-200 hover:bg-zinc-50">
                      <td className="px-4 py-3">
                        <Link href={`/vehicles/${vehicle.id}`} className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-900 text-xs font-semibold text-white">
                            {vehicle.brand.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-zinc-900">{vehicle.brand} {vehicle.model}</div>
                            <div className="text-xs text-zinc-500">{vehicle.demoId}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-zinc-700">{vehicle.year}</td>
                      <td className="px-4 py-3 text-zinc-700">{vehicle.mileage.toLocaleString()} km</td>
                      <td className="px-4 py-3 text-zinc-700">{vehicle.vin}</td>
                      <td className="px-4 py-3 text-zinc-700">{formatCurrency(vehicle.salePrice ?? vehicle.purchasePrice)}</td>
                      <td className="px-4 py-3 text-zinc-700">{location?.name ?? "Unknown"}</td>
                      <td className="px-4 py-3"><span className={`badge ${statusTone(vehicle.status)}`}>{vehicle.status}</span></td>
                      <td className="px-4 py-3 text-zinc-700">{salesperson?.name ?? "Unassigned"}</td>
                      <td className="px-4 py-3 text-zinc-700">{formatDate(vehicle.updatedAt)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"> 
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Demo</div>
                <h2 className="mt-1 text-xl font-semibold">Add Vehicle</h2>
              </div>
              <button onClick={() => setShowModal(false)} className="text-zinc-500">×</button>
            </div>
            <div className="space-y-3">
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" placeholder="Brand" defaultValue="BMW" />
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" placeholder="Model" defaultValue="X5 xDrive30d" />
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" placeholder="Demo ID" defaultValue="AUTO-DEMO-099" />
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" placeholder="Price" defaultValue="€58,900" />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowModal(false)} className="rounded-lg border border-zinc-200 px-3 py-2 text-sm">Cancel</button>
              <button onClick={() => setShowModal(false)} className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white">Save Demo Vehicle</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
