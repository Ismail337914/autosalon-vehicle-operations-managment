"use client";

import { useState } from "react";
import { useAppStore } from "@/components/app-state-provider";
import { statusTone } from "@/lib/utils";

export default function TasksPage() {
  const { tasks, vehicles, createTask, updateTaskStatus } = useAppStore();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Operations</div>
          <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Tasks</h1>
        </div>
        <button onClick={() => setShowCreate(true)} className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white">Create Task</button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-zinc-50 text-xs uppercase tracking-[0.2em] text-zinc-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Due date</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const vehicle = vehicles.find((item) => item.id === task.vehicleId);
                return (
                  <tr key={task.id} className="border-t border-zinc-200">
                    <td className="px-4 py-3 font-medium text-zinc-900">{task.title}</td>
                    <td className="px-4 py-3 text-zinc-700">{vehicle ? `${vehicle.brand} ${vehicle.model}` : "Unknown"}</td>
                    <td className="px-4 py-3 text-zinc-700">{task.assignee}</td>
                    <td className="px-4 py-3 text-zinc-700">{task.priority}</td>
                    <td className="px-4 py-3 text-zinc-700">{new Date(task.dueDate).toLocaleDateString("en-GB")}</td>
                    <td className="px-4 py-3">
                      <select value={task.status} onChange={(event) => updateTaskStatus(task.id, event.target.value as any)} className={`rounded-lg border px-2 py-1 text-xs ${statusTone(task.status)}`}>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-2xl">
            <div className="mb-4">
              <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">New task</div>
              <h2 className="mt-1 text-xl font-semibold">Create operational task</h2>
            </div>
            <div className="space-y-3">
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="Prepare BMW X5 for delivery" />
              <select className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm">
                {vehicles.slice(0, 5).map((vehicle) => (
                  <option key={vehicle.id} value={vehicle.id}>{vehicle.brand} {vehicle.model}</option>
                ))}
              </select>
              <input className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="Marko P." />
              <select className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm">
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
                <option>Critical</option>
              </select>
              <input type="date" className="h-11 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm" defaultValue="2026-09-19" />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setShowCreate(false)} className="rounded-lg border border-zinc-200 px-3 py-2 text-sm">Cancel</button>
              <button onClick={() => {
                const vehicleId = vehicles[0]?.id ?? "veh-001";
                createTask({
                  title: "Prepare BMW X5 for delivery",
                  vehicleId,
                  assignee: "Marko P.",
                  priority: "High",
                  dueDate: "2026-09-19T00:00:00Z",
                  status: "To Do",
                });
                setShowCreate(false);
              }} className="rounded-lg bg-zinc-900 px-3 py-2 text-sm text-white">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
