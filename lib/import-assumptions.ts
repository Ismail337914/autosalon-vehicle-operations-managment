import type { CurrencyCode } from "@/data/types";

/**
 * Parameters for the import cost estimate. They are business assumptions, not law:
 * each one carries its source and whether it has been checked against an official source.
 * Phase 2 moves them into the database so they can be edited in Postavke.
 */
export type Assumption = {
  value: number;
  /** Where the number comes from. */
  source: string;
  /** Date the value applies from (YYYY-MM-DD). */
  validFrom: string;
  /** True only once checked against an official source. */
  verified: boolean;
};

/** BAM is pegged to EUR by the currency board, so this rate is fixed by law. */
export const EUR_TO_BAM: Assumption = {
  value: 1.95583,
  source: "Valutni odbor, fiksni kurs",
  validFrom: "1998-06-22",
  verified: true,
};

/** CHF floats: middle rate from the Central Bank list. Update it before relying on a calculation. */
export const CHF_TO_BAM: Assumption = {
  value: 2.114639,
  source: "CBBiH srednji kurs",
  validFrom: "2026-12-24",
  verified: true,
};

/** VAT on import, charged on customs value + transport to the border + customs duty. */
export const IMPORT_VAT: Assumption = {
  value: 0.17,
  source: "Unio Iske, 24.12.2026.",
  validFrom: "2026-12-24",
  verified: false,
};

/** Customs duty when the vehicle has preferential origin (EUR.1 or origin statement on the invoice; DE and AT under the SSP, CH under EFTA). */
export const CUSTOMS_WITH_ORIGIN_PROOF: Assumption = {
  value: 0,
  source: "Unio Iske, 24.12.2026.",
  validFrom: "2026-12-24",
  verified: false,
};

/**
 * Customs duty without proof of origin depends on the tariff line (Iske: 5–15 %).
 * There is no safe default, so it stays empty until a rate for the tariff line is entered.
 */
export const CUSTOMS_WITHOUT_ORIGIN_PROOF: Assumption | null = null;

export const SOURCE_COUNTRIES = ["DE", "AT", "CH"] as const;
export type SourceCountry = (typeof SOURCE_COUNTRIES)[number];

export function rateToBam(currency: CurrencyCode): number {
  if (currency === "BAM") return 1;
  if (currency === "EUR") return EUR_TO_BAM.value;
  return CHF_TO_BAM.value;
}

export type ImportEstimateInput = {
  purchasePrice: number;
  currency: CurrencyCode;
  /** Transport cost up to the BiH border, same currency as the price. */
  transportToBorder: number;
  hasOriginProof: boolean;
  /** Customs rate for the tariff line (0.05 = 5 %), needed only without proof of origin. */
  customsRateWithoutProof?: number;
};

export type ImportEstimate = {
  customsValueBam: number;
  customsRate: number | null;
  customsBam: number | null;
  vatBam: number | null;
  totalBam: number | null;
  /** Lines the user should know before trusting the total. */
  warnings: string[];
};

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Import cost estimate in BAM. Returns null amounts instead of guessing when a rate is missing. */
export function estimateImportCost(input: ImportEstimateInput): ImportEstimate {
  const warnings: string[] = [];
  const rate = rateToBam(input.currency);
  const customsValueBam = round2((input.purchasePrice + input.transportToBorder) * rate);

  let customsRate: number | null;
  if (input.hasOriginProof) {
    customsRate = CUSTOMS_WITH_ORIGIN_PROOF.value;
    if (!CUSTOMS_WITH_ORIGIN_PROOF.verified) warnings.push("Stopa carine uz dokaz o porijeklu nije provjerena.");
  } else if (input.customsRateWithoutProof !== undefined) {
    customsRate = input.customsRateWithoutProof;
    warnings.push("Carina bez dokaza o porijeklu ide po tarifnoj oznaci, provjeri je sa špediterom.");
  } else {
    customsRate = null;
    warnings.push("Bez dokaza o porijeklu treba unijeti stopu carine za tarifnu oznaku.");
  }
  if (!IMPORT_VAT.verified) warnings.push("Stopa PDV-a nije provjerena.");

  if (customsRate === null) {
    return { customsValueBam, customsRate, customsBam: null, vatBam: null, totalBam: null, warnings };
  }
  const customsBam = round2(customsValueBam * customsRate);
  const vatBam = round2((customsValueBam + customsBam) * IMPORT_VAT.value);
  return {
    customsValueBam,
    customsRate,
    customsBam,
    vatBam,
    totalBam: round2(customsValueBam + customsBam + vatBam),
    warnings,
  };
}
