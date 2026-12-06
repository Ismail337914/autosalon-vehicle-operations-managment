"use client";

import { Badge, DetailList, PageHeader, Panel, PanelBody, PanelHeader } from "@/components/ui";
import { EUR_TO_BAM } from "@/lib/finance";
import { formatNumber } from "@/lib/utils";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Postavke" description="Valute i parametri obračuna. Ovdje se ništa ne unosi dok se aplikacija ne poveže s bazom." />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeader title="Valute" />
          <PanelBody>
            <DetailList
              items={[
                { label: "Glavna valuta", value: "KM (BAM)" },
                { label: "EUR u KM", value: <>{formatNumber(EUR_TO_BAM, 5)} <Badge tone="ok">Fiksni kurs</Badge></> },
                { label: "CHF u KM", value: <Badge tone="warn">Kurs nije unesen</Badge> },
              ]}
            />
            <p className="mt-3 text-xs text-muted">
              Dok kurs za CHF nije unesen, iznosi u CHF se ne preračunavaju u KM i prikazuju se kao „–“.
            </p>
          </PanelBody>
        </Panel>
        <Panel>
          <PanelHeader title="Pravila uvoznih troškova" />
          <PanelBody>
            <DetailList
              items={[
                { label: "Carina", value: <Badge tone="warn">Nije uneseno</Badge> },
                { label: "PDV", value: <Badge tone="warn">Nije uneseno</Badge> },
                { label: "Ostale takse", value: <Badge tone="warn">Nije uneseno</Badge> },
              ]}
            />
            <p className="mt-3 text-xs text-muted">
              Stope se ne pretpostavljaju. Unose se ručno, s datumom važenja, i označavaju se kao neprovjerene dok ih ne potvrdite.
            </p>
          </PanelBody>
        </Panel>
      </div>
    </>
  );
}
