"use client";

import { CompanyMembers } from "@/components/company-members";
import { EmptyState, PageHeader, Panel, Table, Td, Th } from "@/components/ui";
import { roleLabels } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { useSession } from "@/lib/supabase/use-session";

export default function TeamPage() {
  const session = useSession();
  const teamMembers = useAppStore((s) => s.teamMembers);
  const locations = useAppStore((s) => s.locations);
  const tasks = useAppStore((s) => s.tasks);

  if (session.state === "loading") return null;
  if (session.state === "signed_in") {
    return (
      <>
        <PageHeader title="Tim" description="Ko ima pristup firmi i šta smije raditi." />
        <CompanyMembers userId={session.userId} isOwner={session.role === "owner"} />
      </>
    );
  }

  // Without a database: demo people.
  return (
    <>
      <PageHeader title="Tim" description="Demo podaci. Pravi članovi tima se vide kad je baza podešena." />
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
