"use client";

import { useState } from "react";
import { Badge, DetailList, Field, Input, PageHeader, Panel, PanelBody, PanelHeader, Select } from "@/components/ui";
import type { CurrencyCode } from "@/data/types";
import {
  CHF_TO_BAM,
  CUSTOMS_WITH_ORIGIN_PROOF,
  EUR_TO_BAM,
  IMPORT_VAT,
  estimateImportCost,
  type Assumption,
} from "@/lib/import-assumptions";
import { formatDate, formatMoney, formatNumber, formatPercent } from "@/lib/utils";

function Checked({ a }: { a: Assumption }) {
  return a.verified ? <Badge tone="ok">Provjereno</Badge> : <Badge tone="warn">Neprovjereno</Badge>;
}

export default function SettingsPage() {
  const [price, setPrice] = useState("12000");
  const [transport, setTransport] = useState("900");
  const [currency, setCurrency] = useState<CurrencyCode>("EUR");
  const [origin, setOrigin] = useState("yes");
  const [tariff, setTariff] = useState("");

  const estimate = estimateImportCost({
    purchasePrice: Number(price) || 0,
    currency,
    transportToBorder: Number(transport) || 0,
    hasOriginProof: origin === "yes",
    customsRateWithoutProof: tariff === "" ? undefined : Number(tariff) / 100,
  });

  return (
    <>
      <PageHeader title="Postavke" description="Kursevi i stope za procjenu uvoza. Uređivanje dolazi s povezivanjem baze." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Valute" />
          <PanelBody>
            <DetailList
              items={[
                { label: "Glavna valuta", value: "KM (BAM)" },
                { label: "EUR u KM", value: <>{formatNumber(EUR_TO_BAM.value, 5)} <Badge tone="ok">Fiksni kurs</Badge></> },
                {
                  label: "CHF u KM",
                  value: (
                    <>
                      {formatNumber(CHF_TO_BAM.value, 6)} <Checked a={CHF_TO_BAM} />
                    </>
                  ),
                },
              ]}
            />
            <p className="mt-3 text-xs text-muted">
              CHF: {CHF_TO_BAM.source}, {formatDate(CHF_TO_BAM.validFrom)}. Kurs se mijenja, pa ga osvježi prije kupovine.
            </p>
          </PanelBody>
        </Panel>
        <Panel>
          <PanelHeader title="Uvoz iz DE, AT i CH" />
          <PanelBody>
            <DetailList
              items={[
                { label: "PDV", value: <>{formatPercent(IMPORT_VAT.value * 100, 0)} <Checked a={IMPORT_VAT} /></> },
                {
                  label: "Carina uz EUR.1 ili izjavu o porijeklu",
                  value: <>{formatPercent(CUSTOMS_WITH_ORIGIN_PROOF.value * 100, 0)} <Checked a={CUSTOMS_WITH_ORIGIN_PROOF} /></>,
                },
                { label: "Carina bez dokaza o porijeklu", value: <Badge tone="warn">Po tarifnoj oznaci</Badge> },
              ]}
            />
            <p className="mt-3 text-xs text-muted">
              PDV se računa na carinsku vrijednost (cijena + transport do granice) plus carinu. Stope su neprovjerene dok ih ne potvrdi
              UIO ili špediter.
            </p>
          </PanelBody>
        </Panel>
        <Panel className="lg:col-span-2">
          <PanelHeader title="Procjena uvoza" description="Brza računica za jedno vozilo, ne zamjenjuje obračun špeditera." />
          <PanelBody className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Cijena vozila">
                <Input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
              </Field>
              <Field label="Valuta">
                <Select value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyCode)}>
                  <option value="EUR">EUR</option>
                  <option value="CHF">CHF</option>
                  <option value="BAM">KM</option>
                </Select>
              </Field>
              <Field label="Transport do granice">
                <Input inputMode="decimal" value={transport} onChange={(e) => setTransport(e.target.value)} />
              </Field>
              <Field label="Dokaz o porijeklu">
                <Select value={origin} onChange={(e) => setOrigin(e.target.value)}>
                  <option value="yes">Ima (EUR.1 ili izjava)</option>
                  <option value="no">Nema</option>
                </Select>
              </Field>
              {origin === "no" && (
                <Field label="Stopa carine (%)" hint="Po tarifnoj oznaci, obično 5–15 %">
                  <Input inputMode="decimal" value={tariff} onChange={(e) => setTariff(e.target.value)} />
                </Field>
              )}
            </div>
            <div>
              <DetailList
                items={[
                  { label: "Carinska vrijednost", value: formatMoney(estimate.customsValueBam, "BAM", 2) },
                  { label: "Carina", value: estimate.customsBam === null ? "–" : formatMoney(estimate.customsBam, "BAM", 2) },
                  { label: "PDV", value: estimate.vatBam === null ? "–" : formatMoney(estimate.vatBam, "BAM", 2) },
                  {
                    label: "Ukupno na granici",
                    value: <strong>{estimate.totalBam === null ? "–" : formatMoney(estimate.totalBam, "BAM", 2)}</strong>,
                  },
                ]}
              />
              {estimate.warnings.length > 0 && (
                <ul className="mt-3 grid gap-1 text-xs text-warn">
                  {estimate.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              )}
            </div>
          </PanelBody>
        </Panel>
      </div>
    </>
  );
}
