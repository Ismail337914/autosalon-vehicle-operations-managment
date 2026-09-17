"use client";

import { notFound, useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, CheckCircle2, Download, Edit, FileText, PencilLine, ShieldCheck, Truck, Wallet } from "lucide-react";
import { useAppStore } from "@/components/app-state-provider";
import { formatCurrency, formatDate, statusTone } from "@/lib/utils";
import { validNextStatuses } from "@/data/types";

export default function VehicleDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { vehicles, locations, teamMembers, documents, updateVehicleStatus, reserveVehicle } = useAppStore();
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showReserveModal, setShowReserveModal] = useState(false);

  const vehicle = vehicles.find((item) => item.id === params.id);
  if (!vehicle) return notFound();

  const location = locations.find((item) => item.id === vehicle.locationId);
  const salesperson = teamMembers.find((member) => member.id === vehicle.salespersonId);
  const maxStatusReach = [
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
  ];

  const currentIndex = maxStatusReach.indexOf(vehicle.status as (typeof maxStatusReach)[number]);
  const journey = maxStatusReach.map((step, index) => ({
    step,
    done: index <= currentIndex,
    active: step === vehicle.status,
    date: index === 0 ? "12.08.2026" : index === 1 ? "14.08.2026" : index === 2 ? "15.08.2026" : index === 3 ? "16.08.2026" : index === 4 ? "17.09.2026" : index === 5 ? "19.09.2026" : index === 6 ? "21.09.2026" : index === 7 ? "22.09.2026" : index === 8 ? "23.09.2026" : index === 9 ? "25.09.2026" : index === 10 ? "27.09.2026" : index === 11 ? "28.09.2026" : index === 12 ? "29.09.2026" : "Pending",
  }));

  const totalCost = vehicle.purchasePrice + vehicle.transportCost + vehicle.preparationCost + vehicle.otherCosts;
  const margin = (vehicle.salePrice ?? 0) - totalCost;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Vehicle detail</div>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-900">{vehicle.brand} {vehicle.model}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm">Edit Vehicle</button>
          <button onClick={() => setShowStatusModal(true)} className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white">Change Status</button>
          <button onClick={() => setShowReserveModal(true)} className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm">Reserve</button>
          <button className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm">Mark as Sold</button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-zinc-900 text-lg font-semibold text-white">{vehicle.brand.slice(0, 2).toUpperCase()}</div>
                <div>
                  <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Status</div>
                  <div className={`mt-2 badge ${statusTone(vehicle.status)}`}>{vehicle.status}</div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Price</div><div className="mt-2 text-lg font-semibold">{formatCurrency(vehicle.salePrice ?? vehicle.purchasePrice)}</div></div>
              <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Year</div><div className="mt-2 text-lg font-semibold">{vehicle.year}</div></div>
              <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Mileage</div><div className="mt-2 text-lg font-semibold">{vehicle.mileage.toLocaleString()} km</div></div>
              <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Fuel</div><div className="mt-2 text-lg font-semibold">{vehicle.fuel}</div></div>
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Vehicle Journey</div>
                <h2 className="mt-1 text-lg font-semibold text-zinc-900">Lifecycle timeline</h2>
              </div>
            </div>

            <div className="space-y-3">
              {journey.map((item) => (
                <div key={item.step} className="flex items-center gap-4">
                  <div className={`relative flex h-6 w-6 items-center justify-center rounded-full border ${item.done ? "border-zinc-900 bg-zinc-900 text-white" : item.active ? "border-zinc-400 bg-zinc-100 text-zinc-700" : "border-zinc-300 bg-white text-zinc-400"}`}>
                    {item.done ? <CheckCircle2 className="h-3.5 w-3.5" /> : item.active ? <span className="h-2.5 w-2.5 rounded-full bg-zinc-900" /> : <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />}
                  </div>
                  <div className="flex-1 border-b border-zinc-200 pb-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-medium text-zinc-800">{item.step}</div>
                      <div className="text-xs text-zinc-500">{item.date}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Documents</div>
                <h2 className="mt-1 text-lg font-semibold text-zinc-900">Vehicle documents</h2>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {documents.filter((doc) => doc.vehicleId === vehicle.id).map((doc) => (
                <div key={doc.id} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-zinc-900">{doc.title}</div>
                    <FileText className="h-4 w-4 text-zinc-400" />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button className="rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs">View</button>
                    <button className="rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs">Upload</button>
                    <button className="rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs">Download</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card-surface p-5">
            <div className="mb-4 text-xs uppercase tracking-[0.22em] text-zinc-500">Main information</div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2"><span className="text-zinc-500">Price</span><span className="font-semibold text-zinc-900">{formatCurrency(vehicle.salePrice ?? vehicle.purchasePrice)}</span></div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2"><span className="text-zinc-500">Transmission</span><span className="font-semibold text-zinc-900">{vehicle.transmission}</span></div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2"><span className="text-zinc-500">Power</span><span className="font-semibold text-zinc-900">{vehicle.power}</span></div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2"><span className="text-zinc-500">Demo VIN</span><span className="font-semibold text-zinc-900">{vehicle.vin}</span></div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2"><span className="text-zinc-500">Location</span><span className="font-semibold text-zinc-900">{location?.name ?? "Unknown"}</span></div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 px-3 py-2"><span className="text-zinc-500">Assigned sales</span><span className="font-semibold text-zinc-900">{salesperson?.name ?? "Unassigned"}</span></div>
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Financial overview</div>
                <h2 className="mt-1 text-lg font-semibold text-zinc-900">DEMO FINANCIAL DATA</h2>
              </div>
              <Wallet className="h-5 w-5 text-zinc-500" />
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span>Purchase Price</span><span>{formatCurrency(vehicle.purchasePrice)}</span></div>
              <div className="flex justify-between"><span>Transport</span><span>{formatCurrency(vehicle.transportCost)}</span></div>
              <div className="flex justify-between"><span>Preparation</span><span>{formatCurrency(vehicle.preparationCost)}</span></div>
              <div className="flex justify-between"><span>Other Costs</span><span>{formatCurrency(vehicle.otherCosts)}</span></div>
              <div className="border-t border-zinc-200 pt-3 flex justify-between font-semibold"><span>Total Cost</span><span>{formatCurrency(totalCost)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>Sale Price</span><span>{formatCurrency(vehicle.salePrice ?? vehicle.purchasePrice)}</span></div>
              <div className="flex justify-between text-emerald-700"><span>Estimated Margin</span><span>{formatCurrency(margin)}</span></div>
            </div>
          </div>
        </div>
      </div>

      {showStatusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Status change</div>
                <h2 className="mt-1 text-xl font-semibold">{vehicle.brand} {vehicle.model}</h2>
              </div>
              <button onClick={() => setShowStatusModal(false)} className="text-zinc-500">×</button>
            </div>
            <div className="mb-4 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-700">Current status: <span className={`badge ${statusTone(vehicle.status)}`}>{vehicle.status}</span></div>
            <div className="space-y-2">
              {validNextStatuses[vehicle.status as keyof typeof validNextStatuses]?.map((nextStatus) => (
                <button key={nextStatus} onClick={() => { updateVehicleStatus(vehicle.id, nextStatus); setShowStatusModal(false); router.push("/dashboard"); }} className="flex w-full items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left text-sm hover:bg-white">
                  <span>{nextStatus}</span>
                  <span className="text-zinc-500">Select</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showReserveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4">
              <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Reservation</div>
              <h2 className="mt-1 text-xl font-semibold">Reserve {vehicle.brand} {vehicle.model}</h2>
            </div>
            <div className="space-y-3">
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="Customer #10482" />
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="€11,780" />
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="Reservation expiry: 08.10.2026" />
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="Salesperson: Lejla H." />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowReserveModal(false)} className="rounded-lg border border-zinc-200 px-3 py-2 text-sm">Cancel</button>
              <button onClick={() => { reserveVehicle(vehicle.id, "Customer #10482", 11780, "sp-1"); setShowReserveModal(false); router.push("/dashboard"); }} className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white">Confirm reservation</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
