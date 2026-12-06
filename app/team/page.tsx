"use client";

import { EmptyState, PageHeader, Panel, Table, Td, Th } from "@/components/ui";
import { roleLabels } from "@/lib/labels";
import { useAppStore } from "@/lib/store";

export default function TeamPage() {
  const teamMembers = useAppStore((s) => s.teamMembers);
  const locations = useAppStore((s) => s.locations);
  const tasks = useAppStore((s) => s.tasks);

  return (
    <>
      <PageHeader
        title="Tim"
        description="Zaposleni i njihove uloge. Upravljanje pristupom po ulogama dolazi s prijavom korisnika u sljedećoj fazi."
      />
      <Panel>
        {teamMembers.length === 0 ? (
          <EmptyState title="Nema članova tima" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Ime</Th>
                <Th>Uloga</Th>
                <Th>Lokacija</Th>
                <Th align="right">Otvoreni zadaci</Th>
              </tr>
            </thead>
            <tbody>
              {teamMembers.map((m) => (
                <tr key={m.id}>
                  <Td className="font-medium">{m.name}</Td>
                  <Td className="text-muted">{roleLabels[m.role]}</Td>
                  <Td className="text-muted">{locations.find((l) => l.id === m.locationId)?.name}</Td>
                  <Td align="right">{tasks.filter((t) => t.assigneeId === m.id && t.status !== "completed").length}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Panel>
    </>
  );
}
