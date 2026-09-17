"use client";

import Link from "next/link";
import { Activity, ArrowRight, BellRing, CarFront, CircleDashed, DollarSign, MapPinned, PackageCheck, Truck, Users } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, AreaChart, Area, BarChart, Bar } from "recharts";
import { useAppStore } from "@/components/app-state-provider";
import { dashboardFlowData, salesOverview, statuses } from "@/data/mockData";
import { formatCurrency, statusTone } from "@/lib/utils";

const ns = ["7 days", "30 days", "90 days", "This year"] as const;

export default function DashboardPage() {
  const { vehicles, activities, sales, transports, locations, tasks } = useAppStore();

  const kpis = [
    { label: "Total Vehicles", value: vehicles.length, icon: CarFront },
    { label: "Available", value: vehicles.filter((v) => v.status === "AVAILABLE").length, icon: PackageCheck },
    { label: "In Transport", value: vehicles.filter((v) => v.status === "IN TRANSIT").length, icon: Truck },
    { label: "Reserved", value: vehicles.filter((v) => v.status === "RESERVED").length, icon: Users },
    { label: "Sold This Month", value: sales.filter((s) => s.status === "DELIVERED").length, icon: DollarSign },
    { label: "Ready for Delivery", value: vehicles.filter((v) => v.status === "READY FOR DELIVERY").length, icon: ArrowRight },
  ];

  const pieData = [
    { name: "Available", value: vehicles.filter((v) => v.status === "AVAILABLE").length },
    { name: "Reserved", value: vehicles.filter((v) => v.status === "RESERVED").length },
    { name: "In Transit", value: vehicles.filter((v) => v.status === "IN TRANSIT").length },
    { name: "Customs", value: vehicles.filter((v) => v.status === "CUSTOMS").length },
    { name: "Inspection", value: vehicles.filter((v) => v.status === "INSPECTION").length },
    { name: "Preparation", value: vehicles.filter((v) => v.status === "PREPARATION").length },
    { name: "Ready for Delivery", value: vehicles.filter((v) => v.status === "READY FOR DELIVERY").length },
    { name: "Delivered", value: vehicles.filter((v) => v.status === "DELIVERED").length },
  ];

  const alerts = [
    { id: "alert-1", level: "Critical", title: "3 vehicles blocked during inspection", href: "/vehicles", text: "Audio and brake checks need approval" },
    { id: "alert-2", level: "Warning", title: "2 transport records delayed", href: "/transport", text: "Border clearance and customs hold-ups" },
    { id: "alert-3", level: "Info", title: "4 reservations expiring soon", href: "/sales", text: "Follow-up required within 48 hours" },
    { id: "alert-4", level: "Warning", title: "5 vehicles waiting for documentation", href: "/tasks", text: "Registration paperwork pending" },
  ];

  const salesSeries = [
    { name: "Sales", data: salesOverview["30 days"] },
  ];

  const locationSummary = locations.map((location) => {
    const assignedVehicles = vehicles.filter((vehicle) => vehicle.locationId === location.id);
    return {
      ...location,
      total: assignedVehicles.length,
      available: assignedVehicles.filter((vehicle) => vehicle.status === "AVAILABLE").length,
      reserved: assignedVehicles.filter((vehicle) => vehicle.status === "RESERVED").length,
      preparation: assignedVehicles.filter((vehicle) => vehicle.status === "PREPARATION").length,
      transit: assignedVehicles.filter((vehicle) => vehicle.status === "IN TRANSIT").length,
      ready: assignedVehicles.filter((vehicle) => vehicle.status === "READY FOR DELIVERY").length,
    };
  });

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-xs uppercase tracking-[0.3em] text-zinc-500">Good morning, Admin</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">Vehicle Operations Overview</h1>
          <p className="mt-1 text-sm text-zinc-600">Overview of vehicle operations across all Kramar locations.</p>
        </div>
        <div className="inline-flex rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-zinc-600">
          DEMO ENVIRONMENT · SAMPLE DATA
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {kpis.map(({ label, value, icon: Icon }) => (
          <div key={label} className="card-surface p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">{label}</div>
                <div className="mt-3 text-3xl font-semibold text-zinc-900">{value}</div>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-white">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Vehicle Status</h2>
              <p className="text-sm text-zinc-500">Current distribution across operational stages.</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={52} outerRadius={92} paddingAngle={3}>
                  {pieData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={
                        entry.name === "Available"
                          ? "#111827"
                          : entry.name === "Reserved"
                            ? "#d97706"
                            : entry.name === "In Transit"
                              ? "#0ea5e9"
                              : entry.name === "Customs"
                                ? "#8b5cf6"
                                : entry.name === "Inspection"
                                  ? "#f97316"
                                  : entry.name === "Preparation"
                                    ? "#06b6d4"
                                    : entry.name === "Ready for Delivery"
                                      ? "#6366f1"
                                      : "#52525b"
                      }
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [value, "Vehicles"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Vehicle Flow</h2>
              <p className="text-sm text-zinc-500">Vehicle movement through operational stages.</p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboardFlowData}>
                <defs>
                  <linearGradient id="flowFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#111827" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#111827" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#111827" strokeWidth={2.2} fill="url(#flowFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Sales Overview</h2>
              <p className="text-sm text-zinc-500">Monthly performance across the sales funnel.</p>
            </div>
            <div className="flex gap-2 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
              {ns.map((period) => (
                <span key={period} className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-1">
                  {period}
                </span>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesOverview["30 days"].map((value, index) => ({ name: `W${index + 1}`, value }))}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip />
                <Bar dataKey="value" fill="#111827" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Location Overview</h2>
              <p className="text-sm text-zinc-500">Operational performance by Kramar site.</p>
            </div>
          </div>
          <div className="space-y-3">
            {locationSummary.map((location) => (
              <div key={location.id} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-zinc-900">{location.name}</div>
                    <div className="text-xs text-zinc-500">{location.city}</div>
                  </div>
                  <div className="text-sm font-semibold text-zinc-700">{location.total} vehicles</div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-zinc-600 sm:grid-cols-5">
                  <div className="rounded-lg bg-white px-2 py-2">Available: {location.available}</div>
                  <div className="rounded-lg bg-white px-2 py-2">Reserved: {location.reserved}</div>
                  <div className="rounded-lg bg-white px-2 py-2">Prep: {location.preparation}</div>
                  <div className="rounded-lg bg-white px-2 py-2">Transit: {location.transit}</div>
                  <div className="rounded-lg bg-white px-2 py-2">Ready: {location.ready}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Operational Alerts</h2>
              <p className="text-sm text-zinc-500">Critical actions requiring review.</p>
            </div>
          </div>
          <div className="space-y-3">
            {alerts.map((alert) => (
              <Link key={alert.id} href={alert.href} className="block rounded-xl border border-zinc-200 bg-zinc-50 p-3 transition hover:border-zinc-300 hover:bg-white">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className={`badge ${alert.level === "Critical" ? "border-red-200 bg-red-50 text-red-600" : alert.level === "Warning" ? "border-amber-200 bg-amber-50 text-amber-600" : "border-sky-200 bg-sky-50 text-sky-600"}`}>
                    {alert.level}
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="text-sm font-medium text-zinc-800">{alert.title}</div>
                <div className="mt-1 text-xs text-zinc-500">{alert.text}</div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900">Recent Activity</h2>
              <p className="text-sm text-zinc-500">Latest operational updates across the vehicle network.</p>
            </div>
          </div>
          <div className="space-y-3">
            {activities.slice(0, 7).map((item) => (
              <div key={item.id} className="flex gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
                <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white">
                  <Activity className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium text-zinc-900">{item.title}</div>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">{new Date(item.timestamp).toLocaleDateString("en-GB")}</span>
                  </div>
                  <div className="mt-1 text-sm text-zinc-600">{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
