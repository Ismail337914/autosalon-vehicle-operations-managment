"use client";

export default function SettingsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Configuration</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Settings</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card-surface p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.2em] text-zinc-500">Company</div>
          <div className="space-y-3 text-sm text-zinc-700">
            <div className="rounded-xl bg-zinc-50 p-3">Company name: Demo Autosalon</div>
            <div className="rounded-xl bg-zinc-50 p-3">Branding: Generic Demo</div>
            <div className="rounded-xl bg-zinc-50 p-3">Environment: Demo</div>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.2em] text-zinc-500">Locations</div>
          <div className="space-y-3 text-sm text-zinc-700">
            <div className="rounded-xl bg-zinc-50 p-3">Ljubuški</div>
            <div className="rounded-xl bg-zinc-50 p-3">Sarajevo</div>
            <div className="rounded-xl bg-zinc-50 p-3">Banja Luka</div>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.2em] text-zinc-500">Vehicle Statuses</div>
          <div className="space-y-3 text-sm text-zinc-700">
            <div className="rounded-xl bg-zinc-50 p-3">SOURCING → PURCHASED → READY FOR TRANSPORT → IN TRANSIT → CUSTOMS → ARRIVED → INSPECTION → PREPARATION → AVAILABLE → RESERVED → CONTRACT → PAYMENT → READY FOR DELIVERY → DELIVERED</div>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 text-xs uppercase tracking-[0.2em] text-zinc-500">Notifications</div>
          <div className="space-y-3 text-sm text-zinc-700">
            <div className="rounded-xl bg-zinc-50 p-3">Email alerts: Enabled</div>
            <div className="rounded-xl bg-zinc-50 p-3">Transport delay alerts: Enabled</div>
            <div className="rounded-xl bg-zinc-50 p-3">Inspection issue notifications: Enabled</div>
          </div>
        </div>
      </div>
    </div>
  );
}
