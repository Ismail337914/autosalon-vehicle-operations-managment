"use client";

import Link from "next/link";
import { Badge, Button, EmptyState, PageHeader, Panel, Table, Td, Th } from "@/components/ui";
import type { SaleStage } from "@/data/types";
import { saleStageLabels } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/utils";

const stages: SaleStage[] = ["reserved", "contract", "payment", "delivered"];
const nextLabel: Partial<Record<SaleStage, string>> = {
  reserved: "Prelazi u ugovor",
  contract: "Prelazi u plaćanje",
  payment: "Završi prodaju",
};

export default function SalesPage() {
  const sales = useAppStore((s) => s.sales);
  const vehicles = useAppStore((s) => s.vehicles);
  const teamMembers = useAppStore((s) => s.teamMembers);
  const advanceSale = useAppStore((s) => s.advanceSale);

  return (
    <>
      <PageHeader title="Prodaja" description="Rezervacije i prodaje po fazama. Rezervaciju započinjete na stranici vozila." />
      <div className="grid gap-4">
        {stages.map((stage) => {
          const rows = sales.filter((s) => s.stage === stage);
          return (
            <Panel key={stage}>
              <header className="flex items-center justify-between border-b border-line px-4 py-3">
                <h2 className="text-sm font-semibold">{saleStageLabels[stage]}</h2>
                <Badge>{rows.length}</Badge>
              </header>
              {rows.length === 0 ? (
                <EmptyState title="Nema stavki u ovoj fazi" />
              ) : (
                <Table>
                  <thead>
                    <tr>
                      <Th>Vozilo</Th>
                      <Th>Kupac</Th>
                      <Th>Prodavač</Th>
                      <Th align="right">Cijena</Th>
                      <Th align="right">Depozit</Th>
                      <Th>Od</Th>
                      <Th>Akcija</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((s) => {
                      const v = vehicles.find((x) => x.id === s.vehicleId);
                      return (
                        <tr key={s.id}>
                          <Td>
                            {v ? (
                              <Link href={`/vehicles/${v.id}`} className="font-medium hover:text-accent-strong">
                                {v.brand} {v.model}
                              </Link>
                            ) : (
                              "–"
                            )}
                          </Td>
                          <Td>{s.customerName}</Td>
                          <Td className="text-muted">{teamMembers.find((m) => m.id === s.salespersonId)?.name}</Td>
                          <Td align="right">{formatMoney(s.price, s.currency)}</Td>
                          <Td align="right">{formatMoney(s.deposit, s.currency)}</Td>
                          <Td>{formatDate(s.stageSince)}</Td>
                          <Td>
                            {nextLabel[s.stage] && (
                              <Button size="sm" onClick={() => advanceSale(s.id)}>
                                {nextLabel[s.stage]}
                              </Button>
                            )}
                          </Td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
