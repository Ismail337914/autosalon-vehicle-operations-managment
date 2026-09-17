"use client";

import { useMemo, useState } from "react";
import { Clock3, MapPin, Truck } from "lucide-react";
import { useAppStore } from "@/components/app-state-provider";
import { formatDate } from "@/lib/utils";

const stages = ["PURCHASED", "READY FOR TRANSPORT", "IN TRANSIT", "CUSTOMS", "BOSNIA", "ARRIVED"] as const;

export default function TransportPage() {
  const { transports, vehicles, updateTransportStatus } = useAppStore();
  const [selected, setSelected] = useState<string | null>(transports[0]?.id ?? null);

  const selectedTransport = transports.find((item) => item.id === selected) ?? transports[0];
  const selectedVehicle = selectedTransport ? vehicles.find((vehicle) => vehicle.id === selectedTransport.vehicleId) : null;
  const groups = useMemo(() => {
    const map = new Map<string, typeof transports>();
    stages.forEach((stage) => map.set(stage, []));
    transports.forEach((record) => {
      const key = record.currentStage || "IN TRANSIT";
      const arr = map.get(key) ?? [];
      arr.push(record);
      map.set(key, arr);
    });
    return map;
  }, [transports]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Logistics</div>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Transport</h1>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          {stages.map((stage) => (
            <div key={stage} className="card-surface p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-700">{stage}</div>
                <div className="text-xs text-zinc-500">{groups.get(stage)?.length ?? 0} vehicles</div>
              </div>
              <div className="space-y-2">
                {(groups.get(stage) ?? []).map((record) => {
                  const vehicle = vehicles.find((item) => item.id === record.vehicleId);
                  return (
                    <button key={record.id} type="button" onClick={() => setSelected(record.id)} className={`w-full rounded-xl border p-3 text-left ${selected === record.id ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-200 bg-zinc-50 text-zinc-800"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="font-medium">{vehicle?.brand} {vehicle?.model}</div>
                        <span className={`badge ${record.status === "Delayed" ? "border-amber-200 bg-amber-50 text-amber-600" : record.status === "Arrived" ? "border-emerald-200 bg-emerald-50 text-emerald-600" : "border-sky-200 bg-sky-50 text-sky-600"}`}>{record.status}</span>
                      </div>
                      <div className="mt-2 text-xs opacity-80">{record.origin} → {record.destination}</div>
                      <div className="mt-1 text-xs opacity-80">Driver: {record.driver}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {selectedTransport && selectedVehicle && (
          <div className="card-surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-zinc-500">Transport detail</div>
                <h2 className="mt-1 text-xl font-semibold">{selectedVehicle.brand} {selectedVehicle.model}</h2>
              </div>
              <span className={`badge ${selectedTransport.status === "Delayed" ? "border-amber-200 bg-amber-50 text-amber-600" : selectedTransport.status === "Arrived" ? "border-emerald-200 bg-emerald-50 text-emerald-600" : "border-sky-200 bg-sky-50 text-sky-600"}`}>{selectedTransport.status}</span>
            </div>

            <div className="space-y-4 text-sm text-zinc-600">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Vehicle</div><div className="mt-1 font-medium text-zinc-900">{selectedVehicle.demoId}</div></div>
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Driver</div><div className="mt-1 font-medium text-zinc-900">{selectedTransport.driver}</div></div>
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Company</div><div className="mt-1 font-medium text-zinc-900">{selectedTransport.company}</div></div>
                <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">ETA</div><div className="mt-1 font-medium text-zinc-900">{formatDate(selectedTransport.eta)}</div></div>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-zinc-500"><span>Journey</span><span>Last updated 14 min ago</span></div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-700">
                  {['Germany', 'Austria', 'Croatia', 'BiH Border', 'Sarajevo'].map((stop, index, arr) => (
                    <div key={stop} className="flex items-center gap-2">
                      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1">{stop}</span>
                      {index < arr.length - 1 && <span className="text-zinc-400">→</span>}
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-zinc-200 p-3">
                <div className="mb-2 text-[10px] uppercase tracking-[0.2em] text-zinc-500">Status controls</div>
                <div className="flex gap-2 flex-wrap">
                  {(["On Time", "Delayed", "Arrived"] as const).map((state) => (
                    <button key={state} onClick={() => updateTransportStatus(selectedTransport.id, state, state === "Delayed" ? "Border inspection delay" : undefined)} className={`rounded-lg px-3 py-2 text-sm ${selectedTransport.status === state ? "bg-zinc-900 text-white" : "border border-zinc-200 bg-white text-zinc-700"}`}>
                      {state}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
