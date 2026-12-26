"use client";

import { useState } from "react";
import { Badge, DetailList, Field, Input, Panel, PanelBody, PanelHeader, Select } from "@/components/ui";
import type { CurrencyCode } from "@/data/types";
import { calculateImport, rulesFor, type ManualCategory, type Money, type SourceCountry } from "@/lib/import-cost";
import { parseNumber } from "@/lib/parse-number";
import type { ImportRates } from "@/lib/supabase/import-rates";
import { formatMoney, formatPercent } from "@/lib/utils";

const COST_FIELDS: Array<{ key: ManualCategory; label: string; optional?: boolean }> = [
  { key: "paperwork", label: "Špediter i papiri (KM)" },
  { key: "homologation", label: "Homologacija (KM)" },
  { key: "repair", label: "Popravke (KM)" },
  { key: "registration", label: "Registracija (KM)", optional: true },
  { key: "other", label: "Ostalo (KM)", optional: true },
];

const money = (text: string, currency: CurrencyCode, verified = false): Money | null => {
  const amount = parseNumber(text);
  return amount === null ? null : { amount, currency, verified };
};
const km = (value: number | null) => (value === null ? "–" : formatMoney(value, "BAM", 2));

/** Import calculation for one vehicle. All the math is in lib/import-cost.ts; this only collects input and shows the result. */
export function ImportCalculator({ rates }: { rates: ImportRates }) {
  const [form, setForm] = useState({
    price: "",
    currency: "EUR" as CurrencyCode,
    priceSource: "listing",
    country: "DE" as SourceCountry,
    origin: "yes",
    tariff: "",
    transport: "",
    transportCurrency: "EUR" as CurrencyCode,
    afterBorder: "",
    paperwork: "",
    homologation: "",
    repair: "",
    registration: "",
    other: "",
    sale: "",
  });
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const hasOriginProof = form.origin === "yes";
  const context = { rules: rates.rules, date: rates.date, originCountry: form.country, hasOriginProof };
  const placeholder = (category: ManualCategory) => (rulesFor(category, context).length > 0 ? "Po pravilu iz baze" : undefined);
  const costs: Partial<Record<ManualCategory, Money | null>> = { transport: money(form.transport, form.transportCurrency) };
  for (const { key } of COST_FIELDS) costs[key] = money(form[key as "paperwork"], "BAM");

  const result = calculateImport({
    ...context,
    rates: rates.rates,
    isVatRegistered: rates.isVatRegistered,
    purchasePrice: money(form.price, form.currency, form.priceSource === "invoice"),
    salePrice: money(form.sale, "BAM"),
    customsRatePercent: hasOriginProof ? null : parseNumber(form.tariff),
    transportAfterBorder: money(form.afterBorder, form.transportCurrency),
    costs,
  });

  return (
    <Panel className="lg:col-span-2">
      <PanelHeader title="Računica uvoza" description="Trošak i zarada za jedno vozilo. Ne zamjenjuje obračun špeditera." />
      <PanelBody className="grid gap-6 md:grid-cols-2">
        <div className="grid content-start items-start gap-3 sm:grid-cols-2">
          <Field label="Kupovna cijena">
            <Input inputMode="decimal" value={form.price} onChange={set("price")} placeholder="npr. 12.000" />
          </Field>
          <Field label="Valuta cijene">
            <CurrencySelect value={form.currency} onChange={set("currency")} />
          </Field>
          <Field label="Cijena je">
            <Select value={form.priceSource} onChange={set("priceSource")}>
              <option value="listing">Iz oglasa (procjena)</option>
              <option value="invoice">S računa (provjereno)</option>
            </Select>
          </Field>
          <Field label="Zemlja kupovine">
            <Select value={form.country} onChange={set("country")}>
              <option value="DE">Njemačka</option>
              <option value="AT">Austrija</option>
              <option value="CH">Švicarska</option>
            </Select>
          </Field>
          <Field label="Dokaz o porijeklu">
            <Select value={form.origin} onChange={set("origin")}>
              <option value="yes">Ima (EUR.1 ili izjava)</option>
              <option value="no">Nema</option>
            </Select>
          </Field>
          {!hasOriginProof && (
            <Field label="Stopa carine (%)" hint="Po tarifnoj oznaci, pitaj špeditera">
              <Input inputMode="decimal" value={form.tariff} onChange={set("tariff")} />
            </Field>
          )}
          <Field label="Cijeli transport">
            <Input inputMode="decimal" value={form.transport} onChange={set("transport")} placeholder={placeholder("transport")} />
          </Field>
          <Field label="Valuta transporta">
            <CurrencySelect value={form.transportCurrency} onChange={set("transportCurrency")} />
          </Field>
          <Field label="Od toga poslije granice" hint="Nije obavezno. Na taj dio nema carine.">
            <Input inputMode="decimal" value={form.afterBorder} onChange={set("afterBorder")} />
          </Field>
          {COST_FIELDS.map((f) => (
            <Field key={f.key} label={f.label} hint={f.optional ? "Nije obavezno" : undefined}>
              <Input
                inputMode="decimal"
                value={form[f.key as "paperwork"]}
                onChange={set(f.key as "paperwork")}
                placeholder={placeholder(f.key)}
              />
            </Field>
          ))}
          <Field label="Prodajna cijena (KM)" hint="Koliko plaća kupac, s PDV-om">
            <Input inputMode="decimal" value={form.sale} onChange={set("sale")} />
          </Field>
          <p className="text-xs text-muted sm:col-span-2">
            Ako nekog troška nema, upiši 0.{" "}
            {rates.isVatRegistered === true && "Troškove upiši bez PDV-a, jer ga odbijaš."}
            {rates.isVatRegistered === false && "Troškove upiši s PDV-om, jer ga ne možeš odbiti."}
          </p>
        </div>

        <div className="grid content-start gap-4" aria-live="polite">
          {result.lines.length > 0 && (
            <DetailList
              items={result.lines.map((l) => ({
                label: `${l.label}${l.isCost ? "" : " (odbija se)"}`,
                value: (
                  <>
                    {km(l.amountBam)}{" "}
                    <Badge tone={l.status === "verified" ? "ok" : "warn"}>{l.status === "verified" ? "Provjereno" : "Procjena"}</Badge>
                  </>
                ),
              }))}
            />
          )}
          <DetailList
            items={[
              ...(result.totalCostBam === null
                ? [{ label: "Poznato do sada (nije ukupno)", value: km(result.knownCostBam) }]
                : [{ label: "Ukupan trošak", value: <strong>{km(result.totalCostBam)}</strong> }]),
              { label: "Od toga provjereno", value: km(result.verifiedCostBam) },
              { label: "Od toga procjena", value: km(result.estimatedCostBam) },
              ...(rates.isVatRegistered !== false ? [{ label: "Gotovina s uvoznim PDV-om", value: km(result.cashNeededBam) }] : []),
              { label: rates.isVatRegistered ? "Prihod bez PDV-a" : "Prihod", value: km(result.revenueBam) },
              {
                label: result.isEstimate ? "Zarada (procjena)" : "Zarada",
                value: (
                  <strong className={result.profitBam === null ? undefined : result.profitBam < 0 ? "text-danger" : "text-ok"}>
                    {km(result.profitBam)}
                  </strong>
                ),
              },
              { label: "Marža (zarada / prihod)", value: result.marginPercent === null ? "–" : formatPercent(result.marginPercent) },
              { label: "ROI (zarada / trošak)", value: result.roiPercent === null ? "–" : formatPercent(result.roiPercent) },
            ]}
          />
          {result.missing.length > 0 && (
            <div className="text-[13px]">
              <p className="font-medium text-fg">Fali za računicu:</p>
              <ul className="mt-1 grid list-disc gap-0.5 pl-5 text-muted">
                {result.missing.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {result.warnings.length > 0 && (
            <ul className="grid gap-1 text-xs text-warn">
              {result.warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </div>
      </PanelBody>
    </Panel>
  );
}

function CurrencySelect(props: { value: CurrencyCode; onChange: (e: { target: { value: string } }) => void }) {
  return (
    <Select {...props}>
      <option value="EUR">EUR</option>
      <option value="CHF">CHF</option>
      <option value="BAM">KM</option>
    </Select>
  );
}
