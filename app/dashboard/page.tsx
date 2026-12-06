"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge, EmptyState, MetricStrip, PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui";
import { journeyPath } from "@/data/types";
import { chart, tooltipStyle } from "@/lib/chart-theme";
import {
  actualProfitBam,
  costLines,
  expectedProfitBam,
  INVENTORY_STATUSES,
  toBam,
  totalInvestmentBam,
} from "@/lib/finance";
import {
  expenseCategoryLabels,
  taskPriorityLabels,
  taskPriorityTone,
  vehicleStatusLabels,
} from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { formatDateTime, formatDate, formatMoney, formatNumber, monthLabel } from "@/lib/utils";

const monthKey = (iso?: string) => (iso ? iso.slice(0, 7) : undefined);

export default function DashboardPage() {
  const vehicles = useAppStore((s) => s.vehicles);
  const tasks = useAppStore((s) => s.tasks);
  const transports = useAppStore((s) => s.transports);
  const activities = useAppStore((s) => s.activities);
  const teamMembers = useAppStore((s) => s.teamMembers);

  const data = useMemo(() => {
    const inventory = vehicles.filter((v) => INVENTORY_STATUSES.includes(v.status));
    const sold = vehicles.filter((v) => v.status === "sold");
    const investedInStock = inventory.reduce((sum, v) => sum + totalInvestmentBam(v), 0);
    const expectedProfit = inventory.reduce((sum, v) => sum + expectedProfitBam(v), 0);
    const realisedProfit = sold.reduce((sum, v) => sum + (actualProfitBam(v) ?? 0), 0);
    const revenue = sold.reduce((sum, v) => sum + toBam(v.actualSalePrice ?? 0, v.resaleCurrency), 0);

    const months = new Map<string, { month: string; purchased: number; sold: number; profit: number }>();
    const slot = (key: string) => {
      if (!months.has(key)) months.set(key, { month: key, purchased: 0, sold: 0, profit: 0 });
      return months.get(key)!;
    };
    for (const v of vehicles) {
      const p = monthKey(v.purchaseDate);
      if (p) slot(p).purchased += 1;
      const s = monthKey(v.soldAt);
      if (s && v.status === "sold") {
        slot(s).sold += 1;
        slot(s).profit += actualProfitBam(v) ?? 0;
      }
    }
    const monthly = [...months.values()]
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((m) => ({ ...m, label: monthLabel(m.month), profit: Math.round(m.profit) }));

    const statusCounts = journeyPath.map((status) => ({
      status,
      label: vehicleStatusLabels[status],
      count: vehicles.filter((v) => v.status === status).length,
    }));

    const expenses = (["purchase", "transport", "customs", "vat", "repair", "other"] as const).map((key) => ({
      key,
      label: expenseCategoryLabels[key],
      total: Math.round(
        vehicles.reduce((sum, v) => sum + toBam(costLines(v).find((l) => l.key === key)?.amount ?? 0, v.currency), 0),
      ),
    }));

    return { inventory, sold, investedInStock, expectedProfit, realisedProfit, revenue, monthly, statusCounts, expenses };
  }, [vehicles]);

  const maxStatus = Math.max(1, ...data.statusCounts.map((s) => s.count));
  const openTasks = tasks.filter((t) => t.status !== "completed").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const delayed = transports.filter((t) => t.status === "delayed");
  const nameOf = (id?: string) => {
    const v = vehicles.find((item) => item.id === id);
    return v ? `${v.brand} ${v.model}` : undefined;
  };
  const memberName = (id: string) => teamMembers.find((m) => m.id === id)?.name ?? "";

  return (
    <>
      <PageHeader title="Pregled" description="Stanje zaliha, transporta i prodaje na jednom mjestu." />

      <Panel className="mb-4">
        <PanelHeader title="Put vozila" description="Broj vozila u svakoj fazi, od mogućeg prijedloga do prodaje." />
        <div className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4 lg:grid-cols-11">
          {data.statusCounts.map((item) => (
            <Link
              key={item.status}
              href={`/vehicles?status=${item.status}`}
              className="group relative block bg-panel px-3 py-3 transition-colors hover:bg-raised"
            >
              <div className="text-xs leading-tight text-muted">{item.label}</div>
              <div className="mt-1 text-lg font-semibold tabular-nums">{item.count}</div>
              <div className="mt-2 h-1 overflow-hidden rounded-chip bg-line">
                <div
                  className="ap-grow h-full rounded-chip bg-accent"
                  style={{ width: `${(item.count / maxStatus) * 100}%` }}
                />
              </div>
            </Link>
          ))}
        </div>
      </Panel>

      <MetricStrip
        className="mb-4 lg:grid-cols-4"
        items={[
          { label: "Vozila u zalihi", value: formatNumber(data.inventory.length), hint: "kupljena, a još neprodata" },
          { label: "Uloženo u zalihu", value: formatMoney(data.investedInStock, "BAM"), hint: "preračunato u KM" },
          { label: "Očekivana zarada", value: formatMoney(data.expectedProfit, "BAM"), hint: "procjena, bez PDV-a prodaje" },
          {
            label: "Ostvarena zarada",
            value: formatMoney(data.realisedProfit, "BAM"),
            hint: `${data.sold.length} prodanih vozila`,
            tone: data.realisedProfit >= 0 ? "ok" : "danger",
          },
        ]}
      />

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Kupovina i prodaja po mjesecima" description="Broj vozila" />
          <PanelBody>
            {data.monthly.length === 0 ? (
              <EmptyState title="Još nema podataka" />
            ) : (
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthly} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke={chart.grid} vertical={false} />
                    <XAxis dataKey="label" stroke={chart.axis} tickLine={false} fontSize={12} />
                    <YAxis stroke={chart.axis} tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#ffffff0a" }} />
                    <Bar dataKey="purchased" name="Kupljeno" fill={chart.info} radius={[2, 2, 0, 0]} />
                    <Bar dataKey="sold" name="Prodato" fill={chart.accent} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Kretanje zarade" description="Ostvarena zarada od prodaje po mjesecima, u KM" />
          <PanelBody>
            {data.monthly.length === 0 ? (
              <EmptyState title="Još nema podataka" />
            ) : (
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.monthly} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={chart.grid} vertical={false} />
                    <XAxis dataKey="label" stroke={chart.axis} tickLine={false} fontSize={12} />
                    <YAxis stroke={chart.axis} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(value) => formatMoney(Number(value), "BAM")} />
                    <Line type="monotone" dataKey="profit" name="Zarada" stroke={chart.accent} strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Troškovi po kategorijama" description="Zbir za sva vozila, u KM" />
          <PanelBody>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.expenses} layout="vertical" margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke={chart.grid} horizontal={false} />
                  <XAxis type="number" stroke={chart.axis} tickLine={false} fontSize={12} />
                  <YAxis type="category" dataKey="label" stroke={chart.axis} tickLine={false} axisLine={false} fontSize={12} width={72} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#ffffff0a" }} formatter={(value) => formatMoney(Number(value), "BAM")} />
                  <Bar dataKey="total" name="Ukupno" fill={chart.accentSoft} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeader title="Raspodjela po statusu" description="Broj vozila" />
          <PanelBody>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.statusCounts} layout="vertical" margin={{ top: 0, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid stroke={chart.grid} horizontal={false} />
                  <XAxis type="number" stroke={chart.axis} tickLine={false} fontSize={12} allowDecimals={false} />
                  <YAxis type="category" dataKey="label" stroke={chart.axis} tickLine={false} axisLine={false} fontSize={11} width={116} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#ffffff0a" }} />
                  <Bar dataKey="count" name="Vozila" fill={chart.accent} radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PanelBody>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel>
          <PanelHeader title="Otvoreni zadaci" actions={<Link href="/tasks" className="text-[13px] text-accent-strong hover:underline">Svi zadaci</Link>} />
          {openTasks.length === 0 ? (
            <EmptyState title="Nema otvorenih zadataka" />
          ) : (
            <ul className="divide-y divide-line">
              {openTasks.slice(0, 6).map((task) => (
                <li key={task.id} className="flex items-start justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm">{task.title}</div>
                    <div className="text-xs text-muted">
                      {memberName(task.assigneeId)}, rok {formatDate(task.dueDate)}
                    </div>
                  </div>
                  <Badge tone={taskPriorityTone[task.priority]}>{taskPriorityLabels[task.priority]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Upozorenja" />
          <ul className="divide-y divide-line">
            {delayed.length === 0 && openTasks.every((t) => t.priority !== "critical") && (
              <li className="px-4 py-6 text-center text-[13px] text-muted">Trenutno nema upozorenja.</li>
            )}
            {delayed.map((t) => (
              <li key={t.id} className="px-4 py-2.5">
                <Link href="/transport" className="block">
                  <div className="text-sm">{nameOf(t.vehicleId)}: transport kasni</div>
                  <div className="text-xs text-muted">{t.delayReason}</div>
                </Link>
              </li>
            ))}
            {openTasks
              .filter((t) => t.priority === "critical")
              .map((t) => (
                <li key={t.id} className="px-4 py-2.5">
                  <Link href="/tasks" className="block">
                    <div className="text-sm">{t.title}</div>
                    <div className="text-xs text-muted">Kritičan zadatak, rok {formatDate(t.dueDate)}</div>
                  </Link>
                </li>
              ))}
          </ul>
        </Panel>

        <Panel>
          <PanelHeader title="Nedavne aktivnosti" />
          <ul className="divide-y divide-line">
            {activities.slice(0, 6).map((a) => (
              <li key={a.id} className="px-4 py-2.5">
                <div className="text-sm">{a.detail}</div>
                <div className="text-xs text-muted">{formatDateTime(a.timestamp)}</div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
