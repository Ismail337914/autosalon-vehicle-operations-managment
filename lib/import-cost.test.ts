import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateImport, type CostRule, type ExchangeRate, type ImportCostInput, type Money } from "./import-cost.ts";

const rule = (r: Partial<CostRule> & Pick<CostRule, "category" | "calc_method" | "value">): CostRule => ({
  company_id: null,
  origin_country: null,
  name: r.category,
  currency: r.calc_method === "fixed" ? "BAM" : null,
  requires_origin_proof: null,
  effective_from: "2026-01-01",
  effective_to: null,
  is_verified: false,
  ...r,
});
const VAT = rule({ category: "vat", calc_method: "percent_of_vat_base", value: 17 });
const CUSTOMS = rule({ category: "customs", calc_method: "percent_of_customs_value", value: 0, requires_origin_proof: true });
const RATES: ExchangeRate[] = [
  { base: "EUR", quote: "BAM", rate: 1.95583, effective_date: "1999-01-01", is_official: true },
  { base: "CHF", quote: "BAM", rate: 2.114639, effective_date: "2026-12-24", is_official: true },
];
const eur = (amount: number, verified = false): Money => ({ amount, currency: "EUR", verified });
const km = (amount: number, verified = false): Money => ({ amount, currency: "BAM", verified });
const NO_OTHER = { paperwork: km(0), homologation: km(0), repair: km(0) };

const run = (change: Partial<ImportCostInput> = {}) =>
  calculateImport({
    date: "2026-12-26",
    originCountry: "DE",
    hasOriginProof: true,
    isVatRegistered: false,
    purchasePrice: eur(12000),
    salePrice: km(35000),
    costs: { transport: eur(900), ...NO_OTHER },
    rules: [VAT, CUSTOMS],
    rates: RATES,
    ...change,
  });
const line = (r: ReturnType<typeof run>, category: string) => r.lines.find((l) => l.category === category);

test("company outside the VAT system: import VAT is a cost", () => {
  const r = run();
  assert.deepEqual(r.missing, []);
  assert.equal(r.customsValueBam, 25230.21);
  assert.equal(line(r, "vat")?.amountBam, 4289.14);
  assert.equal(r.totalCostBam, 29519.35);
  assert.equal(r.cashNeededBam, 29519.35);
  assert.equal(r.revenueBam, 35000);
  assert.equal(r.profitBam, 5480.65);
  assert.equal(r.marginPercent, 15.66);
  assert.equal(r.roiPercent, 18.57);
});

test("VAT-registered company: import VAT is refunded, revenue is without VAT", () => {
  const r = run({ isVatRegistered: true });
  assert.equal(line(r, "vat")?.isCost, false);
  assert.equal(r.totalCostBam, 25230.21);
  assert.equal(r.cashNeededBam, 29519.35);
  assert.equal(r.revenueBam, 29914.53);
  assert.equal(r.profitBam, 4684.32);
});

test("unknown VAT status: no total and no profit, but the cash needed is known", () => {
  const r = run({ isVatRegistered: null });
  assert.deepEqual(r.missing, ["Da li je firma u sistemu PDV-a"]);
  assert.equal(r.totalCostBam, null);
  assert.equal(r.profitBam, null);
  assert.equal(r.cashNeededBam, 29519.35);
  assert.equal(r.knownCostBam, 25230.21);
});

test("a loss is a negative profit, margin and ROI", () => {
  const r = run({ salePrice: km(25000) });
  assert.equal(r.profitBam, -4519.35);
  assert.equal(r.marginPercent, -18.08);
  assert.equal(r.roiPercent, -15.31);
});

test("a missing rate is named and never counted as zero", () => {
  const cases: Array<[Partial<ImportCostInput>, RegExp]> = [
    [{ rules: [CUSTOMS] }, /Stopa PDV-a pri uvozu/],
    [{ rules: [VAT] }, /^Stopa carine$/],
    [{ hasOriginProof: false }, /tarifnu oznaku/],
    [{ rates: [] }, /Kurs EUR u KM/],
    [{ costs: NO_OTHER }, /^Transport$/],
    [{ costs: { ...NO_OTHER, transport: eur(900), homologation: null } }, /^Homologacija$/],
    [{ purchasePrice: null }, /^Kupovna cijena$/],
    [{ purchasePrice: eur(NaN) }, /Kupovna cijena: ispravan iznos/],
    [{ customsRatePercent: 150 }, /Stopa carine: ispravan postotak/],
  ];
  for (const [change, expected] of cases) {
    const r = run(change);
    assert.equal(r.missing.length, 1, JSON.stringify(r.missing));
    assert.match(r.missing[0], expected);
    assert.equal(r.totalCostBam, null);
    assert.equal(r.cashNeededBam, null);
    assert.equal(r.profitBam, null);
    assert.equal(r.marginPercent, null);
    assert.equal(r.roiPercent, null);
  }
});

test("everything that is missing is listed at once", () => {
  const r = run({ purchasePrice: null, salePrice: null, costs: {}, rules: [], isVatRegistered: null });
  assert.deepEqual(r.missing, [
    "Kupovna cijena", "Transport", "Stopa carine", "Stopa PDV-a pri uvozu", "Špediter i papiri", "Homologacija", "Popravke",
    "Da li je firma u sistemu PDV-a", "Prodajna cijena",
  ]);
});

test("without a sale price there is a total cost but no profit", () => {
  const r = run({ salePrice: null });
  assert.equal(r.totalCostBam, 29519.35);
  assert.equal(r.profitBam, null);
  assert.deepEqual(r.missing, ["Prodajna cijena"]);
});

test("a company rule replaces the shared rules of its category", () => {
  const shared = rule({ category: "paperwork", calc_method: "fixed", value: 500, name: "Špediter" });
  const own = { ...shared, company_id: "a", value: 300 };
  const costs = { ...NO_OTHER, transport: eur(900), paperwork: null };
  assert.equal(line(run({ costs, rules: [VAT, CUSTOMS, shared] }), "paperwork")?.amountBam, 500);
  const r = run({ costs, rules: [VAT, CUSTOMS, shared, own] });
  assert.deepEqual(r.lines.filter((l) => l.category === "paperwork").map((l) => [l.amountBam, l.origin]), [[300, "company_rule"]]);
});

test("a company rule wins even when the shared one is newer and more exact", () => {
  const own = { ...VAT, company_id: "a", value: 10 };
  const shared = { ...VAT, origin_country: "DE", effective_from: "2026-12-01" };
  assert.equal(line(run({ rules: [CUSTOMS, shared, own] }), "vat")?.amountBam, 2523.02);
});

test("a company rule that does not apply leaves the shared one in place", () => {
  for (const other of [{ origin_country: "CH" }, { effective_to: "2026-06-01" }, { effective_from: "2027-01-01" }, { requires_origin_proof: false }]) {
    const own = { ...VAT, company_id: "a", value: 99, ...other };
    assert.equal(line(run({ rules: [CUSTOMS, VAT, own] }), "vat")?.amountBam, 4289.14, JSON.stringify(other));
  }
});

test("between rules of the same owner: exact country first, then the newest", () => {
  const all = rule({ category: "transport", calc_method: "fixed", value: 700, currency: "EUR", name: "Transport" });
  const de = { ...all, origin_country: "DE", value: 900 };
  const deNew = { ...de, value: 1000, effective_from: "2026-12-26" };
  const amount = (rules: CostRule[]) => line(run({ costs: NO_OTHER, rules: [VAT, CUSTOMS, ...rules] }), "transport")?.amountBam;
  assert.equal(amount([all, de]), 1760.25);
  assert.equal(amount([deNew, all, de]), 1955.83);
});

test("two different rules that apply equally are reported, not chosen at random", () => {
  const r = run({ rules: [CUSTOMS, VAT, { ...VAT, value: 20 }] });
  assert.match(r.missing[0], /dvije različite stope/);
  assert.equal(r.totalCostBam, null);
});

test("differently named rules in one category add up", () => {
  const a = rule({ category: "paperwork", calc_method: "fixed", value: 300, name: "Špediter" });
  const r = run({ costs: { ...NO_OTHER, transport: eur(900), paperwork: null }, rules: [VAT, CUSTOMS, a, { ...a, name: "Prevod", value: 50 }] });
  assert.equal(r.totalCostBam, 29869.35);
});

test("customs without proof of origin uses the entered rate, and VAT is charged on it too", () => {
  const r = run({ hasOriginProof: false, customsRatePercent: 10 });
  assert.equal(line(r, "customs")?.amountBam, 2523.02);
  assert.equal(line(r, "vat")?.amountBam, 4718.05); // 17 % of 27.753,23
});

test("transport after the border: no customs, but still VAT", () => {
  const r = run({ hasOriginProof: false, customsRatePercent: 10, transportAfterBorder: eur(300) });
  assert.equal(r.customsValueBam, 24643.46);
  assert.equal(line(r, "customs")?.amountBam, 2464.35);
  assert.equal(line(r, "vat")?.amountBam, 4708.08); // 17 % of 24.643,46 + 2.464,35 + 586,75
  assert.match(run({ transportAfterBorder: eur(901) }).missing[0], /veći od cijelog transporta/);
});

test("a percentage of the customs value can't be part of the customs value", () => {
  const bad = rule({ category: "transport", calc_method: "percent_of_customs_value", value: 5 });
  assert.match(run({ costs: NO_OTHER, rules: [VAT, CUSTOMS, bad] }).missing[0], /Transport: pravilo/);
});

test("verified and estimated costs are kept apart", () => {
  const verified = [VAT, CUSTOMS].map((r) => ({ ...r, is_verified: true }));
  const mixed = run({ purchasePrice: eur(12000, true) });
  assert.equal(mixed.verifiedCostBam, 23469.96);
  assert.equal(mixed.estimatedCostBam, 6049.39);
  assert.equal(mixed.isEstimate, true);
  // A verified rate on an estimated price is still an estimate.
  assert.equal(line(run({ rules: verified }), "vat")?.status, "estimate");

  const known = { transport: eur(900, true), paperwork: km(0, true), homologation: km(0, true), repair: km(0, true) };
  const all = run({ purchasePrice: eur(12000, true), costs: known, rules: verified, salePrice: km(35000, true) });
  assert.equal(all.estimatedCostBam, 0);
  assert.equal(all.isEstimate, false);
  assert.deepEqual(all.warnings, []);
});

test("the exchange rate of the day is used, and an old CHF rate is only an estimate", () => {
  const chf = (date: string) => run({ date, purchasePrice: { amount: 10000, currency: "CHF", verified: true } });
  assert.equal(line(chf("2026-12-26"), "purchase")?.amountBam, 21146.39);
  assert.equal(line(chf("2026-12-26"), "purchase")?.status, "verified");
  assert.equal(line(chf("2027-01-01"), "purchase")?.status, "estimate");
  assert.match(chf("2027-01-01").warnings.join(), /Kurs CHF/);
  assert.ok(chf("2026-12-23").missing.includes("Kurs CHF u KM")); // a later rate is never used for an earlier day
});
