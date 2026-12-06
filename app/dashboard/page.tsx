"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Badge, EmptyState, MetricStrip, PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui";
import { chart, tooltipStyle } from "@/lib/chart-theme";
import { actualProfitBam, expectedProfitBam, INVENTORY_STATUSES, totalInvestmentBam } from "@/lib/finance";
import { taskPriorityLabels, taskPriorityTone } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import type { VehicleStatus } from "@/data/types";
import { formatDate, formatMoney, monthLabel } from "@/lib/utils";

const groups: Array<{ label: string; statuses: VehicleStatus[] }> = [
  { label: "Na putu", statuses: ["purchased", "awaiting_pickup", "in_transportation", "customs_processing"] },
  { label: "U BiH, priprema", statuses: ["arrived_in_bosnia", "undergoing_repairs"] },
  { label: "Spremno za prodaju", statuses: ["ready_for_sale", "reserved"] },
  { label: "Prodato", statuses: ["sold"] },
];

export default function DashboardPage() {
  const vehicles = useAppStore((s) => s.vehicles);
  const tasks = useAppStore((s) => s.tasks);
  const transports = useAppStore((s) => s.transports);

  const data = useMemo(() => {
    const inventory = vehicles.filter((v) => INVENTORY_STATUSES.includes(v.status));
    const sold = vehicles.filter((v) => v.status === "sold");
    const months = new Map<string, number>();
    for (const v of sold) {
      const key = v.soldAt?.slice(0, 7);
      if (key) months.set(key, (months.get(key) ?? 0) + (actualProfitBam(v) ?? 0));
    }
    const monthly = [...months.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, profit]) => ({ label: monthLabel(key), profit: Math.round(profit) }));
    return {
      inventory,
      invested: inventory.reduce((sum, v) => sum + totalInvestmentBam(v), 0),
      expected: inventory.reduce((sum, v) => sum + expectedProfitBam(v), 0),
      monthly,
    };
  }, [vehicles]);

  const todo = tasks
    .filter((t) => t.status !== "completed")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);
  const delayed = transports.filter((t) => t.status === "delayed");

  return (
    <>
      <PageHeader title="Početna" />

      <MetricStrip
        className="mb-4 sm:grid-cols-3"
        items={[
          { label: "Vozila u zalihi", value: String(data.inventory.length) },
          { label: "Uloženo", value: formatMoney(data.invested, "BAM") },
          { label: "Očekivana zarada", value: formatMoney(data.expected, "BAM"), tone: data.expected >= 0 ? "ok" : "danger" },
        ]}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {groups.map((g) => (
          <Link
            key={g.label}
            href="/vehicles"
            className="rounded-panel border border-line bg-panel px-4 py-3 transition-colors hover:border-line-strong"
          >
            <div className="text-2xl font-semibold tabular-nums">{vehicles.filter((v) => g.statuses.includes(v.status)).length}</div>
            <div className="text-[13px] text-muted">{g.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Šta treba uraditi" />
          {todo.length === 0 && delayed.length === 0 ? (
            <EmptyState title="Sve je uređeno" text="Nema otvorenih zadataka ni kašnjenja." />
          ) : (
            <ul className="divide-y divide-line">
              {delayed.map((t) => {
                const v = vehicles.find((x) => x.id === t.vehicleId);
                return (
                  <li key={t.id} className="px-4 py-2.5">
                    <Link href="/transport" className="flex items-center justify-between gap-3">
                      <span className="text-sm">{v ? `${v.brand} ${v.model}` : "Vozilo"}: transport kasni</span>
                      <Badge tone="warn">Kasni</Badge>
                    </Link>
                  </li>
                );
              })}
              {todo.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm">{t.title}</div>
                    <div className="text-xs text-muted">Rok {formatDate(t.dueDate)}</div>
                  </div>
                  <Badge tone={taskPriorityTone[t.priority]}>{taskPriorityLabels[t.priority]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Zarada od prodaje" description="Po mjesecima, u KM" />
          <PanelBody>
            {data.monthly.length === 0 ? (
              <EmptyState title="Još nema prodanih vozila" />
            ) : (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.monthly} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={chart.grid} vertical={false} />
                    <XAxis dataKey="label" stroke={chart.axis} tickLine={false} fontSize={12} />
                    <YAxis stroke={chart.axis} tickLine={false} axisLine={false} fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#ffffff0a" }} formatter={(v) => formatMoney(Number(v), "BAM")} />
                    <Bar dataKey="profit" name="Zarada" fill={chart.accent} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </PanelBody>
        </Panel>
      </div>
    </>
  );
}
