import { demoRates, demoRules } from "@/data/demo-rates";
import type { CostRule, ExchangeRate } from "@/lib/import-cost";
import { createClient } from "./client";
import { supabaseConfigured } from "./env";
import { errorText } from "./errors";

export type ImportRates = {
  /** Day the rates were read for (YYYY-MM-DD, local time in BiH). */
  date: string;
  rules: CostRule[];
  rates: ExchangeRate[];
  isVatRegistered: boolean | null;
};

const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Sarajevo" }).format(new Date());

/**
 * Everything the import calculation needs from the database. A failed request is returned as an error,
 * so it is never mistaken for "this rate does not exist".
 */
export async function loadImportRates(): Promise<{ data: ImportRates } | { error: string }> {
  const date = today();
  if (!supabaseConfigured) return { data: { date, rules: demoRules, rates: demoRates, isVatRegistered: null } };

  const supabase = createClient();
  const latest = (base: string) =>
    supabase
      .from("exchange_rates")
      .select("base, quote, rate, effective_date, is_official")
      .eq("base", base)
      .eq("quote", "BAM")
      .lte("effective_date", date)
      .order("effective_date", { ascending: false })
      .limit(1);
  // No company filter here: the database returns only shared rules and the user's own company.
  const [rules, eur, chf, company] = await Promise.all([
    supabase
      .from("import_cost_rules")
      .select(
        "company_id, origin_country, name, category, calc_method, value, currency, requires_origin_proof, effective_from, effective_to, is_verified",
      ),
    latest("EUR"),
    latest("CHF"),
    supabase.from("companies").select("is_vat_registered").maybeSingle(),
  ]);
  const failed = rules.error ?? eur.error ?? chf.error ?? company.error;
  if (failed) return { error: errorText(failed) };
  return {
    data: {
      date,
      rules: rules.data ?? [],
      rates: [...(eur.data ?? []), ...(chf.data ?? [])],
      isVatRegistered: company.data?.is_vat_registered ?? null,
    },
  };
}
