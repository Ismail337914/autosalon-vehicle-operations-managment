import type { CurrencyCode } from "@/data/types";

/**
 * The import calculation: total cost, profit, margin and ROI for one vehicle, in BAM.
 * It has no rates of its own. Rules come from import_cost_rules and rates from exchange_rates,
 * and when something is missing the result says what, instead of counting it as zero.
 */

export const SOURCE_COUNTRIES = ["DE", "AT", "CH"] as const;
export type SourceCountry = (typeof SOURCE_COUNTRIES)[number];

export type CostCategory =
  | "purchase_related"
  | "transport"
  | "customs"
  | "vat"
  | "tax"
  | "homologation"
  | "paperwork"
  | "registration"
  | "repair"
  | "other";

/** One row of import_cost_rules. */
export type CostRule = {
  /** Null = shared default for every company. */
  company_id: string | null;
  /** Null = every source country. */
  origin_country: string | null;
  name: string;
  category: CostCategory;
  calc_method: "fixed" | "percent_of_purchase_price" | "percent_of_customs_value" | "percent_of_vat_base";
  value: number;
  currency: string | null;
  /** Null = always; true/false = only with/without proof of origin. */
  requires_origin_proof: boolean | null;
  effective_from: string;
  effective_to: string | null;
  is_verified: boolean;
};

/** One row of exchange_rates. */
export type ExchangeRate = {
  base: string;
  quote: string;
  rate: number;
  effective_date: string;
  is_official: boolean;
};

export type Money = {
  amount: number;
  currency: CurrencyCode;
  /** True only for a known amount (invoice, contract). Everything else is an estimate. */
  verified?: boolean;
};

/** Categories the user can enter by hand. Customs and VAT are always calculated. */
export type ManualCategory = Exclude<CostCategory, "customs" | "vat">;

export type ImportCostInput = {
  /** Day of the calculation (YYYY-MM-DD): decides which rules and rates apply. */
  date: string;
  originCountry: SourceCountry;
  hasOriginProof: boolean;
  /** companies.is_vat_registered. Null = the company has not answered yet. */
  isVatRegistered: boolean | null;
  purchasePrice: Money | null;
  /** Price the buyer pays, VAT included. */
  salePrice: Money | null;
  /** Customs rate for the tariff line, in percent (10 = 10 %). Replaces the customs rule. */
  customsRatePercent?: number | null;
  /** The part of transport after the BiH border: no customs duty on it, but import VAT applies. */
  transportAfterBorder?: Money | null;
  /** Amounts entered by hand. Each replaces the rules of its category; 0 means "there is no such cost". */
  costs?: Partial<Record<ManualCategory, Money | null>>;
  rules: CostRule[];
  rates: ExchangeRate[];
};

export type CostLine = {
  category: CostCategory | "purchase";
  label: string;
  amountBam: number;
  status: "verified" | "estimate";
  origin: "input" | "company_rule" | "shared_rule";
  /** False for import VAT that a VAT-registered company gets back. */
  isCost: boolean;
};

export type ImportCostResult = {
  lines: CostLine[];
  /** What has to be entered before the empty results below can be calculated. */
  missing: string[];
  warnings: string[];
  customsValueBam: number | null;
  /** Sum of the costs known so far. Not a total while anything is missing. */
  knownCostBam: number;
  verifiedCostBam: number;
  estimatedCostBam: number;
  totalCostBam: number | null;
  /** Money needed up front: total cost plus import VAT that is refunded later. */
  cashNeededBam: number | null;
  /** Sale price without VAT for a VAT-registered company, otherwise the full price. */
  revenueBam: number | null;
  profitBam: number | null;
  /** Profit / revenue. */
  marginPercent: number | null;
  /** Profit / total cost. */
  roiPercent: number | null;
  /** True when any number behind the result is an estimate. */
  isEstimate: boolean;
};

const LABELS: Record<CostCategory, string> = {
  purchase_related: "Troškovi kupovine",
  transport: "Transport",
  customs: "Carina",
  vat: "Uvozni PDV",
  tax: "Porezi i takse",
  homologation: "Homologacija",
  paperwork: "Špediter i papiri",
  registration: "Registracija",
  repair: "Popravke",
  other: "Ostalo",
};

/** Without an amount or a rule for these there is no total. The others count only when entered. */
export const REQUIRED_COSTS: ManualCategory[] = ["transport", "paperwork", "homologation", "repair"];
/** Paid before the car is cleared, so they are part of the customs value. */
const BEFORE_CUSTOMS: ManualCategory[] = ["purchase_related", "transport"];
const AFTER_CUSTOMS: ManualCategory[] = ["paperwork", "homologation", "repair", "registration", "tax", "other"];

/** A floating rate older than this is only an estimate. */
const MAX_RATE_AGE_DAYS = 7;

/** toPrecision removes binary noise first, so 1.005 rounds to 1.01. */
const round2 = (n: number) => Math.round(Number((n * 100).toPrecision(12))) / 100;
const isAmount = (n: number) => Number.isFinite(n) && n >= 0;
const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

/** The rate valid on a date, or null. Only direct rates to BAM are used. */
export function findRate(rates: ExchangeRate[], currency: CurrencyCode, date: string): ExchangeRate | null {
  return rates
    .filter((r) => r.base === currency && r.quote === "BAM" && r.effective_date <= date)
    .reduce<ExchangeRate | null>((best, r) => (!best || r.effective_date > best.effective_date ? r : best), null);
}

/**
 * Rules of one category that apply here. A company's own rules replace the shared ones of that category,
 * but only if they apply: a company rule for another country or an expired one changes nothing.
 */
export function rulesFor(
  category: CostCategory,
  { rules, date, originCountry, hasOriginProof }: Pick<ImportCostInput, "rules" | "date" | "originCountry" | "hasOriginProof">,
): CostRule[] {
  const valid = rules.filter(
    (r) =>
      r.category === category &&
      r.effective_from <= date &&
      (r.effective_to === null || r.effective_to >= date) &&
      (r.origin_country === null || r.origin_country === originCountry) &&
      (r.requires_origin_proof === null || r.requires_origin_proof === hasOriginProof),
  );
  const own = valid.filter((r) => r.company_id !== null);
  return own.length > 0 ? own : valid;
}

/** The more exact rule wins (country, then proof of origin), then the newer one. "conflict" = no way to tell. */
function pickOne(rules: CostRule[]): CostRule | "conflict" | undefined {
  const rank = (r: CostRule) =>
    `${r.origin_country === null ? 0 : 1}${r.requires_origin_proof === null ? 0 : 1}${r.effective_from}`;
  if (rules.length === 0) return undefined;
  const [first, ...rest] = [...rules].sort((a, b) => (rank(a) < rank(b) ? 1 : -1));
  const differs = (r: CostRule) =>
    r.value !== first.value || r.calc_method !== first.calc_method || r.currency !== first.currency;
  return rest.some((r) => rank(r) === rank(first) && differs(r)) ? "conflict" : first;
}

export function calculateImport(input: ImportCostInput): ImportCostResult {
  const lines: CostLine[] = [];
  const missing = new Set<string>();
  const warnings = new Set<string>();

  /** Converts to BAM. Null (and a note in "missing") when there is no rate. */
  function toBam(amount: number, currency: string | null): { bam: number; exact: boolean } | null {
    if (currency === "BAM") return { bam: round2(amount), exact: true };
    const rate = findRate(input.rates, currency as CurrencyCode, input.date);
    if (!rate) {
      missing.add(`Kurs ${currency} u KM`);
      return null;
    }
    // EUR is pegged to BAM by the currency board, so its rate never gets old.
    const old = currency !== "EUR" && daysBetween(rate.effective_date, input.date) > MAX_RATE_AGE_DAYS;
    if (old) warnings.add(`Kurs ${currency} je stariji od ${MAX_RATE_AGE_DAYS} dana, pa je iznos samo procjena.`);
    return { bam: round2(amount * rate.rate), exact: rate.is_official && !old };
  }

  function addMoney(category: CostLine["category"], label: string, money: Money) {
    if (!isAmount(money.amount)) {
      missing.add(`${label}: ispravan iznos`);
      return null;
    }
    const converted = toBam(money.amount, money.currency);
    if (!converted) return null;
    const line: CostLine = {
      category,
      label,
      amountBam: converted.bam,
      status: money.verified && converted.exact ? "verified" : "estimate",
      origin: "input",
      isCost: true,
    };
    lines.push(line);
    return line;
  }

  type Base = { bam: number; verified: boolean } | null;
  const bases: Record<Exclude<CostRule["calc_method"], "fixed">, Base> = {
    percent_of_purchase_price: null,
    percent_of_customs_value: null,
    percent_of_vat_base: null,
  };

  function addRule(rule: CostRule, label: string, isCost = true) {
    let amountBam: number;
    let exact: boolean;
    if (rule.calc_method === "fixed") {
      const converted = toBam(rule.value, rule.currency);
      if (!converted) return null;
      ({ bam: amountBam, exact } = converted);
    } else {
      const base = bases[rule.calc_method];
      // The base is unknown because something before it is missing, and that is already in the list.
      if (!base) return null;
      amountBam = round2((base.bam * rule.value) / 100);
      exact = base.verified;
    }
    if (!rule.is_verified) warnings.add(`Pravilo „${rule.name}“ nije provjereno.`);
    const line: CostLine = {
      category: rule.category,
      label,
      amountBam,
      status: rule.is_verified && exact ? "verified" : "estimate",
      origin: rule.company_id === null ? "shared_rule" : "company_rule",
      isCost,
    };
    lines.push(line);
    return line;
  }

  /** Adds a category from the entered amount or from its rules. False when it can't be calculated. */
  function addCategory(category: ManualCategory): boolean {
    const label = LABELS[category];
    const entered = input.costs?.[category];
    if (entered) return addMoney(category, label, entered) !== null;

    const rules = rulesFor(category, input);
    if (rules.length === 0) {
      if (!REQUIRED_COSTS.includes(category)) return true;
      missing.add(label);
      return false;
    }
    // Rules with different names add up (špediter + prevod); the same name is one rule with several versions.
    const byName = new Map<string, CostRule[]>();
    for (const r of rules) {
      const key = r.name.trim().toLowerCase();
      byName.set(key, [...(byName.get(key) ?? []), r]);
    }
    let ok = true;
    for (const versions of byName.values()) {
      const rule = pickOne(versions);
      if (!rule) continue;
      if (rule === "conflict") {
        missing.add(`${label}: dva različita pravila „${versions[0].name}“ važe istovremeno`);
        ok = false;
      } else if (BEFORE_CUSTOMS.includes(category) && !["fixed", "percent_of_purchase_price"].includes(rule.calc_method)) {
        // It would be a percentage of a value that it is itself part of.
        missing.add(`${label}: pravilo „${rule.name}“ mora biti iznos ili postotak kupovne cijene`);
        ok = false;
      } else if (!addRule(rule, versions.length === rules.length ? label : `${label}: ${rule.name}`)) {
        ok = false;
      }
    }
    return ok;
  }

  /** Customs and VAT are one rate each, so exactly one rule has to win. */
  function pickRate(category: "customs" | "vat", methods: CostRule["calc_method"][], whenNone: string) {
    const rule = pickOne(rulesFor(category, input).filter((r) => methods.includes(r.calc_method)));
    if (rule === "conflict") missing.add(`${LABELS[category]}: dvije različite stope važe istovremeno`);
    else if (!rule) missing.add(whenNone);
    return rule === "conflict" ? undefined : rule;
  }

  // ----- Purchase and everything paid before customs -----
  let purchase: CostLine | null = null;
  if (!input.purchasePrice || input.purchasePrice.amount === 0) missing.add("Kupovna cijena");
  else purchase = addMoney("purchase", "Kupovna cijena", input.purchasePrice);
  if (purchase) bases.percent_of_purchase_price = { bam: purchase.amountBam, verified: purchase.status === "verified" };
  // Every category is tried even when an earlier one failed, so the list of what is missing is complete.
  const beforeOk = BEFORE_CUSTOMS.map(addCategory).every(Boolean);

  // ----- Customs value -----
  const dutiable = [...lines];
  let afterBorder: { bam: number; exact: boolean } | null = { bam: 0, exact: true };
  if (input.transportAfterBorder) {
    const { amount, currency } = input.transportAfterBorder;
    afterBorder = isAmount(amount) ? toBam(amount, currency) : null;
    const transport = lines.filter((l) => l.category === "transport").reduce((sum, l) => sum + l.amountBam, 0);
    if (!isAmount(amount)) missing.add("Transport poslije granice: ispravan iznos");
    else if (afterBorder && beforeOk && afterBorder.bam > transport) {
      missing.add("Transport poslije granice: ne može biti veći od cijelog transporta");
      afterBorder = null;
    }
  }
  if (purchase && beforeOk && afterBorder) {
    const paid = dutiable.reduce((sum, l) => sum + l.amountBam, 0);
    bases.percent_of_customs_value = {
      bam: round2(paid - afterBorder.bam),
      verified: dutiable.every((l) => l.status === "verified") && (!input.transportAfterBorder || Boolean(input.transportAfterBorder.verified)),
    };
  }
  const customsValue = bases.percent_of_customs_value;

  // ----- Customs duty -----
  let customs: CostLine | null = null;
  const manualRate = input.customsRatePercent;
  if (manualRate !== undefined && manualRate !== null) {
    if (!isAmount(manualRate) || manualRate > 100) missing.add("Stopa carine: ispravan postotak");
    else if (customsValue) {
      customs = {
        category: "customs",
        label: LABELS.customs,
        amountBam: round2((customsValue.bam * manualRate) / 100),
        status: "estimate",
        origin: "input",
        isCost: true,
      };
      lines.push(customs);
    }
  } else {
    const rule = pickRate(
      "customs",
      ["percent_of_customs_value", "percent_of_purchase_price"],
      input.hasOriginProof ? "Stopa carine" : "Stopa carine za tarifnu oznaku (nema dokaza o porijeklu)",
    );
    if (rule) customs = addRule(rule, LABELS.customs);
  }

  // ----- Import VAT: on the customs value + duty + transport to the first destination in BiH -----
  if (customsValue && customs && afterBorder) {
    bases.percent_of_vat_base = {
      bam: round2(customsValue.bam + customs.amountBam + afterBorder.bam),
      verified: customsValue.verified && customs.status === "verified" && afterBorder.exact,
    };
  }
  const vatRule = pickRate("vat", ["percent_of_vat_base"], "Stopa PDV-a pri uvozu");
  if (vatRule) addRule(vatRule, LABELS.vat, input.isVatRegistered !== true);

  AFTER_CUSTOMS.forEach(addCategory);

  // ----- Totals -----
  // Only the VAT status is unknown: the cash needed is the same either way, the cost is not.
  const allLinesKnown = missing.size === 0;
  if (input.isVatRegistered === null) missing.add("Da li je firma u sistemu PDV-a");
  const sum = (list: CostLine[]) => round2(list.reduce((total, l) => total + l.amountBam, 0));
  const costLines = lines.filter((l) => l.isCost && !(l.category === "vat" && input.isVatRegistered === null));
  const totalCostBam = missing.size === 0 ? sum(costLines) : null;

  // ----- Sale -----
  let revenueBam: number | null = null;
  let saleVerified = false;
  if (!input.salePrice || input.salePrice.amount === 0) missing.add("Prodajna cijena");
  else if (!isAmount(input.salePrice.amount)) missing.add("Prodajna cijena: ispravan iznos");
  else {
    const sale = toBam(input.salePrice.amount, input.salePrice.currency);
    if (sale && input.isVatRegistered === false) revenueBam = sale.bam;
    // The standard rate is the same for imports and for sales in BiH (VAT Act, art. 23).
    if (sale && input.isVatRegistered && vatRule) revenueBam = round2(sale.bam / (1 + vatRule.value / 100));
    saleVerified = Boolean(sale?.exact && input.salePrice.verified);
  }
  const profitBam = totalCostBam !== null && revenueBam !== null ? round2(revenueBam - totalCostBam) : null;

  return {
    lines,
    missing: [...missing],
    warnings: [...warnings],
    customsValueBam: customsValue?.bam ?? null,
    knownCostBam: sum(costLines),
    verifiedCostBam: sum(costLines.filter((l) => l.status === "verified")),
    estimatedCostBam: sum(costLines.filter((l) => l.status === "estimate")),
    totalCostBam,
    cashNeededBam: allLinesKnown ? sum(lines) : null,
    revenueBam,
    profitBam,
    marginPercent: profitBam !== null && revenueBam ? round2((profitBam / revenueBam) * 100) : null,
    roiPercent: profitBam !== null && totalCostBam ? round2((profitBam / totalCostBam) * 100) : null,
    isEstimate: !saleVerified || lines.some((l) => l.status === "estimate"),
  };
}
