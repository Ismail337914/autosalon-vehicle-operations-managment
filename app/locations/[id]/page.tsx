"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Badge, Button, EmptyState, MetricStrip, PageHeader, Panel, Table, Td, Th } from "@/components/ui";
import { INVENTORY_STATUSES } from "@/lib/finance";
import { vehicleStatusLabels, vehicleStatusTone } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { formatKm, formatMoney } from "@/lib/utils";

export default function LocationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const locations = useAppStore((s) => s.locations);
  const vehicles = useAppStore((s) => s.vehicles);
  const teamMembers = useAppStore((s) => s.teamMembers);
  const location = locations.find((l) => l.id === id);

  if (!location) {
    return (
      <Panel>
        <EmptyState
          title="Lokacija nije pronađena"
          action={
            <Link href="/locations">
              <Button>Nazad na lokacije</Button>
            </Link>
          }
        />
      </Panel>
    );
  }

  const here = vehicles.filter((v) => v.locationId === location.id && INVENTORY_STATUSES.includes(v.status));
  const team = teamMembers.filter((m) => m.locationId === location.id);

  return (
    <>
      <PageHeader title={location.name} description={location.city} />
      <MetricStrip
        className="mb-4 sm:grid-cols-3"
        items={[
          { label: "Vozila na lokaciji", value: String(here.length) },
          { label: "Kapacitet", value: String(location.capacity) },
          { label: "Zaposleni", value: String(team.length), hint: `Voditelj: ${teamMembers.find((m) => m.id === location.managerId)?.name ?? "–"}` },
        ]}
      />
      <Panel>
        {here.length === 0 ? (
          <EmptyState title="Trenutno nema vozila na ovoj lokaciji" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Vozilo</Th>
                <Th>Status</Th>
                <Th align="right">Kilometraža</Th>
                <Th align="right">Procjena prodaje</Th>
              </tr>
            </thead>
            <tbody>
              {here.map((v) => (
                <tr key={v.id}>
                  <Td>
                    <Link href={`/vehicles/${v.id}`} className="font-medium hover:text-accent-strong">
                      {v.brand} {v.model} {v.year}
                    </Link>
                  </Td>
                  <Td>
                    <Badge tone={vehicleStatusTone[v.status]}>{vehicleStatusLabels[v.status]}</Badge>
                  </Td>
                  <Td align="right">{formatKm(v.mileageKm)}</Td>
                  <Td align="right">{formatMoney(v.estimatedResalePrice, v.resaleCurrency)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
