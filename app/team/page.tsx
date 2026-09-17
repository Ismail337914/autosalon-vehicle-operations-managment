"use client";

import { useAppStore } from "@/components/app-state-provider";

export default function TeamPage() {
  const { teamMembers } = useAppStore();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Operations team</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Team</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {teamMembers.map((member) => (
          <div key={member.id} className="card-surface p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-900 text-sm font-semibold text-white">{member.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</div>
              <div>
                <div className="text-lg font-semibold text-zinc-900">{member.name}</div>
                <div className="text-sm text-zinc-500">{member.role}</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-zinc-700">
              <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Location</div><div className="mt-2 font-semibold text-zinc-900">{member.location}</div></div>
              <div className="rounded-xl bg-zinc-50 p-3"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Active Tasks</div><div className="mt-2 font-semibold text-zinc-900">{member.activeTasks}</div></div>
              <div className="rounded-xl bg-zinc-50 p-3 col-span-2"><div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Vehicles Assigned</div><div className="mt-2 font-semibold text-zinc-900">{member.vehiclesAssigned}</div></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
