"use client";

import { BarChart, Bar, LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const inventory = [
  { name: "Ljubuški", value: 92 },
  { name: "Sarajevo", value: 108 },
  { name: "Banja Luka", value: 76 },
];

const sales = [
  { name: "Jan", value: 42 },
  { name: "Feb", value: 55 },
  { name: "Mar", value: 48 },
  { name: "Apr", value: 64 },
  { name: "May", value: 70 },
  { name: "Jun", value: 79 },
];

const turnover = [
  { name: "Q1", value: 180000 },
  { name: "Q2", value: 215000 },
  { name: "Q3", value: 248000 },
  { name: "Q4", value: 292000 },
];

export default function ReportsPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Management analytics</div>
        <h1 className="mt-2 text-2xl font-semibold text-zinc-900">Reports</h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Inventory</div>
              <h2 className="mt-1 text-lg font-semibold">Location stock</h2>
            </div>
            <span className="badge border-zinc-200 bg-zinc-50 text-zinc-600">DEMO DATA</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventory}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip />
                <Bar dataKey="value" fill="#111827" radius={[8,8,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Sales</div>
              <h2 className="mt-1 text-lg font-semibold">Monthly sales</h2>
            </div>
            <span className="badge border-zinc-200 bg-zinc-50 text-zinc-600">DEMO DATA</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sales}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#111827" strokeWidth={3} dot={{r:4}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Vehicle turnover</div>
              <h2 className="mt-1 text-lg font-semibold">Turnover value</h2>
            </div>
            <span className="badge border-zinc-200 bg-zinc-50 text-zinc-600">DEMO DATA</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={turnover}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip formatter={(value) => [`€${Number(value).toLocaleString()}`, "Revenue"]} />
                <Bar dataKey="value" fill="#374151" radius={[8,8,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-zinc-500">Profitability</div>
              <h2 className="mt-1 text-lg font-semibold">Gross margin outlook</h2>
            </div>
            <span className="badge border-zinc-200 bg-zinc-50 text-zinc-600">DEMO DATA</span>
          </div>
          <div className="space-y-3 text-sm text-zinc-700">
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>Gross margin</span><span className="font-semibold">€812,400</span></div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>Transport costs</span><span className="font-semibold">€48,200</span></div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>Preparation costs</span><span className="font-semibold">€38,800</span></div>
            <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-3"><span>Documentation</span><span className="font-semibold">€16,400</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
