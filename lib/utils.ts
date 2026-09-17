import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function statusTone(status: string) {
  const palette: Record<string, string> = {
    AVAILABLE: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    RESERVED: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    "IN TRANSIT": "bg-sky-500/10 text-sky-600 border-sky-500/20",
    CUSTOMS: "bg-violet-500/10 text-violet-600 border-violet-500/20",
    INSPECTION: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    PREPARATION: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20",
    "READY FOR DELIVERY": "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
    DELIVERED: "bg-neutral-700 text-neutral-100 border-neutral-600",
    BLOCKED: "bg-red-500/10 text-red-600 border-red-500/20",
    REPAIR: "bg-rose-500/10 text-rose-600 border-rose-500/20",
    CONTRACT: "bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-500/20",
    PAYMENT: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    "READY FOR TRANSPORT": "bg-slate-500/10 text-slate-600 border-slate-500/20",
    PURCHASED: "bg-zinc-500/10 text-zinc-600 border-zinc-500/20",
    SOURCING: "bg-stone-500/10 text-stone-600 border-stone-500/20",
    ARRIVED: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    "To Do": "bg-slate-500/10 text-slate-600 border-slate-500/20",
    "In Progress": "bg-amber-500/10 text-amber-600 border-amber-500/20",
    Completed: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  };

  return palette[status] ?? "bg-slate-500/10 text-slate-600 border-slate-500/20";
}
