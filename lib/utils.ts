import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import type { CurrencyCode } from "@/data/types";

// Teach tailwind-merge the geometry tokens from lib/geometry.mjs, so h-control-sm overrides h-control.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ["control", "control-sm"],
      radius: ["panel", "panel-inner", "dropdown", "dropdown-inner", "modal", "modal-inner", "control"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const NBSP = " ";

const CURRENCY_SUFFIX: Record<CurrencyCode, string> = {
  BAM: "KM",
  EUR: "EUR",
  CHF: "CHF",
};

function groupThousands(digits: string) {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Bosnian number format: 15.500 and 1.234,56. Independent of ICU so server and browser always agree. */
export function formatNumber(value: number, decimals = 0) {
  if (!Number.isFinite(value)) return "–";
  const fixed = Math.abs(value).toFixed(decimals);
  const [integer, fraction] = fixed.split(".");
  const sign = value < 0 && Number(fixed) !== 0 ? "−" : "";
  return `${sign}${groupThousands(integer)}${fraction ? `,${fraction}` : ""}`;
}

/** 15.500 KM, 24.900 EUR, 8.200 CHF */
export function formatMoney(value: number, currency: CurrencyCode = "BAM", decimals = 0) {
  if (!Number.isFinite(value)) return "–";
  return `${formatNumber(value, decimals)}${NBSP}${CURRENCY_SUFFIX[currency]}`;
}

export function formatKm(value: number) {
  return `${formatNumber(value)}${NBSP}km`;
}

export function formatPercent(value: number, decimals = 1) {
  if (!Number.isFinite(value)) return "–";
  return `${formatNumber(value, decimals)}${NBSP}%`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** 05.12.2026 (UTC, so server and browser render the same text). */
export function formatDate(iso: string) {
  const date = new Date(iso);
  return `${pad(date.getUTCDate())}.${pad(date.getUTCMonth() + 1)}.${date.getUTCFullYear()}`;
}

export function formatDateTime(iso: string) {
  const date = new Date(iso);
  return `${formatDate(iso)} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;
}

const MONTHS_SHORT = ["jan", "feb", "mar", "apr", "maj", "jun", "jul", "aug", "sep", "okt", "nov", "dec"];

export function monthLabel(key: string) {
  const [year, month] = key.split("-").map(Number);
  return `${MONTHS_SHORT[month - 1]} ${String(year).slice(2)}`;
}
