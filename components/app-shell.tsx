"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Gauge,
  MapPinned,
  Menu,
  Search,
  Settings,
  Truck,
  UserCog,
  Users,
  Warehouse,
  Wrench,
  CarFront,
  BarChart3,
  ClipboardList,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useAppStore } from "@/components/app-state-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge },
  { href: "/vehicles", label: "Vehicles", icon: CarFront },
  { href: "/transport", label: "Transport", icon: Truck },
  { href: "/locations", label: "Locations", icon: MapPinned },
  { href: "/sales", label: "Sales", icon: BarChart3 },
  { href: "/tasks", label: "Tasks", icon: ClipboardList },
  { href: "/reports", label: "Reports", icon: Warehouse },
  { href: "/team", label: "Team", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { vehicles, locations, tasks, transports, toasts } = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  const searchResults = useMemo(() => {
    if (!search.trim()) return [];
    const q = search.toLowerCase();
    const matches = [
      ...vehicles
        .filter((vehicle) =>
          [vehicle.brand, vehicle.model, vehicle.demoId, vehicle.vin].join(" ").toLowerCase().includes(q),
        )
        .slice(0, 4)
        .map((vehicle) => ({
          type: "Vehicle",
          label: `${vehicle.brand} ${vehicle.model}`,
          href: `/vehicles/${vehicle.id}`,
          meta: `${vehicle.demoId} · ${vehicle.status}`,
        })),
      ...locations
        .filter((location) => `${location.name} ${location.city}`.toLowerCase().includes(q))
        .slice(0, 3)
        .map((location) => ({
          type: "Location",
          label: location.name,
          href: `/locations/${location.id}`,
          meta: `${location.city} · ${location.manager}`,
        })),
      ...tasks
        .filter((task) => task.title.toLowerCase().includes(q))
        .slice(0, 3)
        .map((task) => ({
          type: "Task",
          label: task.title,
          href: "/tasks",
          meta: task.status,
        })),
      ...transports
        .filter((transport) => {
          const vehicle = vehicles.find((item) => item.id === transport.vehicleId);
          return `${vehicle?.brand ?? ""} ${vehicle?.model ?? ""}`.toLowerCase().includes(q);
        })
        .slice(0, 3)
        .map((transport) => ({
          type: "Transport",
          label: `${vehicles.find((vehicle) => vehicle.id === transport.vehicleId)?.brand ?? "Vehicle"} ${vehicles.find((vehicle) => vehicle.id === transport.vehicleId)?.model ?? ""}`,
          href: "/transport",
          meta: transport.currentStage,
        })),
    ];

    return matches.slice(0, 8);
  }, [locations, search, tasks, transports, vehicles]);

  const NavContent = () => (
    <div className="flex h-full flex-col bg-zinc-950/90 text-zinc-200">
      <div className="border-b border-white/10 p-5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-[0.28em] text-zinc-500">AUTO SALON</div>
            <div className="mt-1 text-[10px] font-medium tracking-[0.24em] text-zinc-400">VEHICLE OPERATIONS</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-zinc-800 text-white shadow-sm ring-1 ring-white/5"
                  : "text-zinc-400 hover:bg-zinc-900 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 text-xs text-zinc-400">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-800 font-semibold text-zinc-200">A</div>
          <div>
            <div className="font-medium text-zinc-200">Admin</div>
            <div className="text-zinc-500">Operations Manager</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-100 text-zinc-900">
      <div className="flex h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-zinc-200 bg-zinc-950 lg:block">
          <NavContent />
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 shrink-0 border-r border-zinc-200 bg-zinc-950 transition-transform lg:hidden",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <NavContent />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-zinc-200 bg-white/95 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-4 w-4" />
                </button>
                <div className="hidden sm:flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-600">
                  DEMO ENVIRONMENT · SAMPLE DATA
                </div>
              </div>

              <div className="relative hidden min-w-0 flex-1 max-w-xl lg:block">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search vehicles, tasks, transport, locations"
                  className="h-10 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm outline-none ring-0 placeholder:text-zinc-400 focus:border-zinc-400"
                />
                {searchResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-12 z-50 rounded-xl border border-zinc-200 bg-white p-2 shadow-xl">
                    {searchResults.map((item, index) => (
                      <button
                        key={`${item.label}-${index}`}
                        type="button"
                        onClick={() => {
                          setSearch("");
                          router.push(item.href);
                        }}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-zinc-50"
                      >
                        <div>
                          <div className="text-sm font-medium text-zinc-800">{item.label}</div>
                          <div className="text-xs text-zinc-500">{item.meta}</div>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-400">{item.type}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-600 md:flex">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  DEMO
                </div>
                <button type="button" className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50">
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
                </button>
                <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white">A</div>
                  <div className="hidden text-left sm:block">
                    <div className="text-sm font-medium text-zinc-900">Admin</div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Manager</div>
                  </div>
                  <ChevronDown className="h-4 w-4 text-zinc-500" />
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-auto bg-zinc-100">{children}</main>
        </div>
      </div>

      {toasts.length > 0 && (
        <div className="fixed right-4 top-20 z-[60] flex max-w-sm flex-col gap-2">
          {toasts.map((toast) => (
            <div key={toast.id} className="rounded-xl border border-zinc-200 bg-white p-3 text-sm font-medium text-zinc-800 shadow-lg">
              {toast.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
