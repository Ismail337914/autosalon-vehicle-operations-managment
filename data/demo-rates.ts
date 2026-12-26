import type { CurrencyCode } from "@/data/types";
import type { CostRule, ExchangeRate } from "@/lib/import-cost";

// Rates for the demo pages and for running without a database. The real calculation reads
// import_cost_rules and exchange_rates instead (lib/supabase/import-rates.ts) and never falls back to these.

export const demoRates: ExchangeRate[] = [
  { base: "EUR", quote: "BAM", rate: 1.95583, effective_date: "1999-01-01", is_official: true },
  { base: "CHF", quote: "BAM", rate: 2.114639, effective_date: "2026-12-24", is_official: true },
];

const shared = { company_id: null, origin_country: null, currency: null, effective_from: "2026-12-24", effective_to: null, is_verified: false };

export const demoRules: CostRule[] = [
  { ...shared, name: "PDV pri uvozu", category: "vat", calc_method: "percent_of_vat_base", value: 17, requires_origin_proof: null },
  { ...shared, name: "Carina uz dokaz o porijeklu", category: "customs", calc_method: "percent_of_customs_value", value: 0, requires_origin_proof: true },
];

export function demoRateToBam(currency: CurrencyCode): number {
  return currency === "BAM" ? 1 : (demoRates.find((r) => r.base === currency)?.rate ?? NaN);
}
