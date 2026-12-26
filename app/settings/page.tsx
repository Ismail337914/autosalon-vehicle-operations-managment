"use client";

import { useEffect, useState } from "react";
import { ImportCalculator } from "@/components/import-calculator";
import { Badge, DetailList, EmptyState, Field, PageHeader, Panel, PanelBody, PanelHeader, Select } from "@/components/ui";
import { findRate, type CostRule } from "@/lib/import-cost";
import { createClient } from "@/lib/supabase/client";
import { errorText } from "@/lib/supabase/errors";
import { loadImportRates, type ImportRates } from "@/lib/supabase/import-rates";
import { useSession } from "@/lib/supabase/use-session";
import { formatDate, formatMoney, formatNumber, formatPercent } from "@/lib/utils";

const percentOf = {
  percent_of_purchase_price: "kupovne cijene",
  percent_of_customs_value: "carinske vrijednosti",
  percent_of_vat_base: "osnovice za PDV",
};

function ruleValue(r: CostRule) {
  if (r.calc_method === "fixed") return formatMoney(r.value, (r.currency ?? "BAM") as "BAM" | "EUR" | "CHF", 2);
  return `${formatPercent(r.value, Number.isInteger(r.value) ? 0 : 2)} ${percentOf[r.calc_method]}`;
}

export default function SettingsPage() {
  const session = useSession();
  const [rates, setRates] = useState<ImportRates | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const demo = session.state === "demo";
  const role = session.state === "signed_in" && session.active ? session.role : null;
  // Same roles as the database rule cost_rules_select: anyone else would get an empty list of rates.
  const canCalculate = demo || role === "owner" || role === "manager" || role === "finance";
  const canEditVat = demo || role === "owner";

  useEffect(() => {
    if (!canCalculate) return;
    let cancelled = false;
    loadImportRates().then((result) => {
      if (cancelled) return;
      if ("error" in result) setError(result.error);
      else setRates(result.data);
    });
    return () => {
      cancelled = true;
    };
  }, [canCalculate]);

  async function changeVat(value: string) {
    if (!rates || session.state === "loading" || session.state === "signed_out") return;
    const isVatRegistered = value === "" ? null : value === "yes";
    setError("");
    if (session.state === "signed_in") {
      if (!session.companyId) return;
      setSaving(true);
      const { data, error } = await createClient()
        .from("companies")
        .update({ is_vat_registered: isVatRegistered })
        .eq("id", session.companyId)
        .select("id");
      setSaving(false);
      if (error) return setError(errorText(error));
      if (data.length === 0) return setError("Nemaš dozvolu za ovu izmjenu.");
    }
    setRates({ ...rates, isVatRegistered });
  }

  const vatAnswer = rates?.isVatRegistered === true ? "yes" : rates?.isVatRegistered === false ? "no" : "";
  const chf = rates && findRate(rates.rates, "CHF", rates.date);
  const eur = rates && findRate(rates.rates, "EUR", rates.date);
  const activeRules = rates?.rules.filter((r) => r.effective_from <= rates.date && (!r.effective_to || r.effective_to >= rates.date)) ?? [];

  return (
    <>
      <PageHeader
        title="Postavke"
        description={demo ? "Demo stope i kursevi, jer baza nije povezana." : "PDV status firme, kursevi i stope za računicu uvoza."}
      />
      {error && (
        <p role="alert" className="mb-4 text-[13px] text-danger">
          {error}
        </p>
      )}
      {!canCalculate && session.state !== "loading" ? (
        <Panel>
          <EmptyState title="Nemaš pristup stopama" text="Računicu uvoza vide vlasnik, menadžer i finansije." />
        </Panel>
      ) : !rates ? (
        !error && <p className="text-sm text-muted">Učitavanje…</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <PanelHeader title="Firma i valute" />
            <PanelBody className="grid gap-4">
              <Field
                label="Je li firma u sistemu PDV-a?"
                hint={canEditVat ? "Od ovoga zavisi da li je uvozni PDV trošak." : "Mijenja samo vlasnik."}
              >
                <Select value={vatAnswer} onChange={(e) => changeVat(e.target.value)} disabled={!canEditVat || saving}>
                  <option value="">Nije odgovoreno</option>
                  <option value="yes">Da, odbija uvozni PDV</option>
                  <option value="no">Ne, uvozni PDV je trošak</option>
                </Select>
              </Field>
              <DetailList
                items={[
                  { label: "EUR u KM", value: eur ? formatNumber(eur.rate, 5) : <Badge tone="warn">Nema kursa</Badge> },
                  {
                    label: chf ? `CHF u KM, ${formatDate(chf.effective_date)}` : "CHF u KM",
                    value: chf ? formatNumber(chf.rate, 6) : <Badge tone="warn">Nema kursa</Badge>,
                  },
                ]}
              />
            </PanelBody>
          </Panel>
          <Panel>
            <PanelHeader title="Pravila za uvoz" description="Pravilo firme ima prednost nad zajedničkim." />
            <PanelBody>
              {activeRules.length === 0 ? (
                <p className="text-sm text-muted">Nema važećih pravila.</p>
              ) : (
                <DetailList
                  items={activeRules.map((r) => ({
                    label: `${r.name}${r.origin_country ? ` (${r.origin_country})` : ""}, od ${formatDate(r.effective_from)}`,
                    value: (
                      <>
                        {ruleValue(r)} <Badge>{r.company_id ? "Firma" : "Zajedničko"}</Badge>{" "}
                        <Badge tone={r.is_verified ? "ok" : "warn"}>{r.is_verified ? "Provjereno" : "Neprovjereno"}</Badge>
                      </>
                    ),
                  }))}
                />
              )}
            </PanelBody>
          </Panel>
          <ImportCalculator rates={rates} />
        </div>
      )}
    </>
  );
}
