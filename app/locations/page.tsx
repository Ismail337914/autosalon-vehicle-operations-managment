"use client";

import Link from "next/link";
import { EmptyState, PageHeader, Panel, Table, Td, Th } from "@/components/ui";
import { INVENTORY_STATUSES } from "@/lib/finance";
import { useAppStore } from "@/lib/store";
import { formatNumber } from "@/lib/utils";

export default function LocationsPage() {
  const locations = useAppStore((s) => s.locations);
  const vehicles = useAppStore((s) => s.vehicles);
  const teamMembers = useAppStore((s) => s.teamMembers);

  return (
    <>
      <PageHeader title="Lokacije" description="Salon i skladišta u BiH. Broj vozila se računa iz evidencije vozila." />
      <Panel>
        {locations.length === 0 ? (
          <EmptyState title="Nema lokacija" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Lokacija</Th>
                <Th>Voditelj</Th>
                <Th align="right">Vozila</Th>
                <Th align="right">Kapacitet</Th>
              </tr>
            </thead>
            <tbody>
              {locations.map((l) => {
                const count = vehicles.filter((v) => v.locationId === l.id && INVENTORY_STATUSES.includes(v.status)).length;
                return (
                  <tr key={l.id} className="hover:bg-raised/40">
                    <Td>
                      <Link href={`/locations/${l.id}`} className="font-medium hover:text-accent-strong">
                        {l.name}
                      </Link>
                      <div className="text-xs text-muted">{l.city}</div>
                    </Td>
                    <Td className="text-muted">{teamMembers.find((m) => m.id === l.managerId)?.name}</Td>
                    <Td align="right">{formatNumber(count)}</Td>
                    <Td align="right">{formatNumber(l.capacity)}</Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
