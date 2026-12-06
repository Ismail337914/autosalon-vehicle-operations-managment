"use client";

import Link from "next/link";
import { EmptyState, PageHeader, Panel, PanelHeader, Table, Td, Th } from "@/components/ui";
import { actualProfitBam, expectedProfitBam, roiPercent, toBam, totalInvestmentBam } from "@/lib/finance";
import { useAppStore } from "@/lib/store";
import { formatMoney, formatPercent } from "@/lib/utils";

export default function ReportsPage() {
  const vehicles = useAppStore((s) => s.vehicles);
  const sold = vehicles.filter((v) => v.status === "sold");
  const inStock = vehicles.filter((v) => ["ready_for_sale", "reserved", "arrived_in_bosnia", "undergoing_repairs"].includes(v.status));

  return (
    <>
      <PageHeader title="Izvještaji" description="Profitabilnost prodanih vozila i očekivana zarada na zalihi. Iznosi su u KM." />
      <div className="grid gap-4">
        <Panel>
          <PanelHeader title="Prodana vozila" description="Stvarna prodajna cijena umanjena za sve troškove nabave." />
          {sold.length === 0 ? (
            <EmptyState title="Još nema prodanih vozila" />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Vozilo</Th>
                  <Th align="right">Uloženo</Th>
                  <Th align="right">Prodato za</Th>
                  <Th align="right">Zarada</Th>
                  <Th align="right">ROI</Th>
                </tr>
              </thead>
              <tbody>
                {sold.map((v) => {
                  const inv = totalInvestmentBam(v);
                  const profit = actualProfitBam(v) ?? NaN;
                  return (
                    <tr key={v.id}>
                      <Td>
                        <Link href={`/vehicles/${v.id}`} className="hover:text-accent-strong">
                          {v.brand} {v.model} {v.year}
                        </Link>
                      </Td>
                      <Td align="right">{formatMoney(inv, "BAM")}</Td>
                      <Td align="right">{formatMoney(toBam(v.actualSalePrice ?? NaN, v.resaleCurrency), "BAM")}</Td>
                      <Td align="right" className={profit < 0 ? "text-danger" : "text-ok"}>
                        {formatMoney(profit, "BAM")}
                      </Td>
                      <Td align="right">{formatPercent(roiPercent(profit, inv))}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Panel>

        <Panel>
          <PanelHeader title="Zaliha u BiH" description="Očekivana zarada prema vlastitoj procjeni cijene prodaje." />
          {inStock.length === 0 ? (
            <EmptyState title="Nema vozila u zalihi" />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Vozilo</Th>
                  <Th align="right">Uloženo</Th>
                  <Th align="right">Procjena prodaje</Th>
                  <Th align="right">Očekivana zarada</Th>
                  <Th align="right">ROI</Th>
                </tr>
              </thead>
              <tbody>
                {inStock.map((v) => {
                  const inv = totalInvestmentBam(v);
                  const profit = expectedProfitBam(v);
                  return (
                    <tr key={v.id}>
                      <Td>
                        <Link href={`/vehicles/${v.id}`} className="hover:text-accent-strong">
                          {v.brand} {v.model} {v.year}
                        </Link>
                      </Td>
                      <Td align="right">{formatMoney(inv, "BAM")}</Td>
                      <Td align="right">{formatMoney(toBam(v.estimatedResalePrice, v.resaleCurrency), "BAM")}</Td>
                      <Td align="right" className={profit < 0 ? "text-danger" : "text-ok"}>
                        {formatMoney(profit, "BAM")}
                      </Td>
                      <Td align="right">{formatPercent(roiPercent(profit, inv))}</Td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Panel>
      </div>
    </>
  );
}
