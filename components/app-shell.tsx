"use client";

import {
  BarChart3,
  CarFront,
  LogOut,
  ClipboardList,
  FileBarChart,
  Gauge,
  MapPinned,
  Menu,
  Search,
  Settings,
  Truck,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAppStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import { useSession, type SessionInfo } from "@/lib/supabase/use-session";
import { roleLabels, vehicleStatusLabels } from "@/lib/labels";
import { cn } from "@/lib/utils";

const mainNav = [
  { href: "/dashboard", label: "Početna", icon: Gauge },
  { href: "/vehicles", label: "Vozila", icon: CarFront },
  { href: "/sales", label: "Prodaja", icon: BarChart3 },
  { href: "/tasks", label: "Zadaci", icon: ClipboardList },
];

const moreNav = [
  { href: "/transport", label: "Transport", icon: Truck },
  { href: "/locations", label: "Lokacije", icon: MapPinned },
  { href: "/reports", label: "Izvještaji", icon: FileBarChart },
  { href: "/team", label: "Tim", icon: Users },
  { href: "/settings", label: "Postavke", icon: Settings },
];

function NavGroup({
  items,
  pathname,
  onNavigate,
  small,
}: {
  items: typeof mainNav;
  pathname: string;
  onNavigate: () => void;
  small?: boolean;
}) {
  return (
    <div className="space-y-0.5">
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-full px-3.5 transition-colors",
              small ? "min-h-control-sm text-[13px]" : "min-h-control text-sm font-medium",
              active ? "bg-raised text-fg" : "text-muted hover:bg-raised/60 hover:text-fg",
            )}
          >
            <Icon className={cn("h-4 w-4", active && "text-accent-strong")} />
            {label}
          </Link>
        );
      })}
    </div>
  );
}

function AccountFooter({ session }: { session: SessionInfo }) {
  const router = useRouter();
  if (session.state === "demo") {
    return <div className="border-t border-line p-4 text-xs text-subtle">Demo podaci, baza nije podešena.</div>;
  }
  if (session.state !== "signed_in") return <div className="border-t border-line p-4" />;
  return (
    <div className="flex items-center gap-2 border-t border-line p-3">
      <div className="min-w-0 flex-1 px-1">
        <div className="truncate text-[13px] font-medium text-fg">{session.fullName || session.email}</div>
        <div className="truncate text-xs text-subtle">{session.role ? roleLabels[session.role] : session.email}</div>
      </div>
      <button
        type="button"
        aria-label="Odjavi se"
        title="Odjavi se"
        onClick={async () => {
          await createClient().auth.signOut();
          router.replace("/login");
          router.refresh();
        }}
        className="inline-flex h-control-sm w-control-sm shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-raised hover:text-fg"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

function NavContent({ pathname, onNavigate, session }: { pathname: string; onNavigate: () => void; session: SessionInfo }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center border-b border-line px-5">
        <span className="text-[15px] font-semibold tracking-tight text-fg">
          Auto<span className="text-accent-strong">Place</span>
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        <NavGroup items={mainNav} pathname={pathname} onNavigate={onNavigate} />
        <div className="mt-5 mb-1 px-3 text-xs text-subtle">Ostalo</div>
        <NavGroup items={moreNav} pathname={pathname} onNavigate={onNavigate} small />
      </nav>
      <AccountFooter session={session} />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // These pages come before the user has access to a company, so they have no menu.
  if (pathname === "/login" || pathname === "/company" || pathname.startsWith("/auth")) return <>{children}</>;
  return <Shell pathname={pathname}>{children}</Shell>;
}

function Shell({ children, pathname }: { children: React.ReactNode; pathname: string }) {
  const session = useSession();
  const router = useRouter();
  const vehicles = useAppStore((s) => s.vehicles);
  const locations = useAppStore((s) => s.locations);
  const tasks = useAppStore((s) => s.tasks);
  const toasts = useAppStore((s) => s.toasts);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState("");

  // Signed in, but without a company or still waiting for approval: /company explains what to do.
  const needsCompany = session.state === "signed_in" && !session.active;
  useEffect(() => {
    if (needsCompany) router.replace("/company");
  }, [needsCompany, router]);

  // Pages that already read the real database. The rest still show demo data and say so.
  const realData = session.state === "signed_in" && pathname === "/team";

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return [
      ...vehicles
        .filter((v) => `${v.brand} ${v.model} ${v.vin}`.toLowerCase().includes(q))
        .slice(0, 5)
        .map((v) => ({
          key: v.id,
          label: `${v.brand} ${v.model} ${v.year}`,
          meta: vehicleStatusLabels[v.status],
          href: `/vehicles/${v.id}`,
        })),
      ...locations
        .filter((l) => `${l.name} ${l.city}`.toLowerCase().includes(q))
        .slice(0, 2)
        .map((l) => ({ key: l.id, label: l.name, meta: l.city, href: `/locations/${l.id}` })),
      ...tasks
        .filter((t) => t.title.toLowerCase().includes(q))
        .slice(0, 3)
        .map((t) => ({ key: t.id, label: t.title, meta: "Zadatak", href: "/tasks" })),
    ].slice(0, 8);
  }, [vehicles, locations, tasks, search]);

  return (
    <div className="flex h-screen bg-canvas text-fg">
      <aside className="hidden w-60 shrink-0 border-r border-line bg-panel lg:block">
        <NavContent pathname={pathname} onNavigate={() => undefined} session={session} />
      </aside>

      {drawer && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setDrawer(false)} />}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 border-r border-line bg-panel transition-transform lg:hidden",
          drawer ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <button
          type="button"
          aria-label="Zatvori meni"
          onClick={() => setDrawer(false)}
          className="absolute top-2.5 right-3 inline-flex h-control-sm w-control-sm items-center justify-center rounded-full text-muted hover:bg-raised hover:text-fg"
        >
          <X className="h-4 w-4" />
        </button>
        <NavContent pathname={pathname} onNavigate={() => setDrawer(false)} session={session} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-panel px-4 sm:px-6">
          <button
            type="button"
            aria-label="Otvori meni"
            onClick={() => setDrawer(true)}
            className="inline-flex h-control w-control shrink-0 items-center justify-center rounded-full border border-line text-muted hover:text-fg lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="relative min-w-0 max-w-md flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pretraži vozila, lokacije i zadatke"
              aria-label="Pretraga"
              className="h-control w-full rounded-control border border-line bg-canvas pr-3.5 pl-10 text-sm text-fg placeholder:text-subtle hover:border-line-strong focus-visible:border-accent focus-visible:outline-offset-0"
            />
            {results.length > 0 && (
              <div className="absolute top-[calc(var(--spacing-control)+6px)] right-0 left-0 z-50 rounded-dropdown border border-line-strong bg-panel p-1">
                {results.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setSearch("");
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between gap-3 min-h-control-sm rounded-dropdown-inner px-3 py-2 text-left hover:bg-raised"
                  >
                    <span className="truncate text-sm text-fg">{item.label}</span>
                    <span className="shrink-0 text-xs text-muted">{item.meta}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {!realData && (
            <span className="ml-auto hidden rounded-full border border-warn/30 bg-warn/10 px-3 py-1 text-xs font-medium text-warn sm:inline">
              Demo podaci
            </span>
          )}
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
            {session.state === "loading" || needsCompany ? (
              <p className="text-sm text-muted">Učitavanje…</p>
            ) : (
              children
            )}
          </div>
        </main>
      </div>

      <div className="pointer-events-none fixed right-4 bottom-4 z-[60] grid gap-2" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="ap-toast rounded-panel border border-line-strong bg-raised px-4 py-2.5 text-sm text-fg"
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
}
