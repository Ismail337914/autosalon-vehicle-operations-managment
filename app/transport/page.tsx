"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge, Button, EmptyState, Field, Input, MetricStrip, Modal, PageHeader, Panel, Table, Td, Th } from "@/components/ui";
import type { TransportStatus } from "@/data/types";
import { transportStatusLabels, transportStatusTone } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";

const nextStatus: Partial<Record<TransportStatus, { to: TransportStatus; label: string }>> = {
  planned: { to: "awaiting_pickup", label: "Čeka preuzimanje" },
  awaiting_pickup: { to: "in_transit", label: "Označi: u tranzitu" },
  in_transit: { to: "arrived", label: "Označi: stiglo" },
  delayed: { to: "in_transit", label: "Nastavi transport" },
};

export default function TransportPage() {
  const transports = useAppStore((s) => s.transports);
  const vehicles = useAppStore((s) => s.vehicles);
  const locations = useAppStore((s) => s.locations);
  const teamMembers = useAppStore((s) => s.teamMembers);
  const updateTransportStatus = useAppStore((s) => s.updateTransportStatus);
  const [delayFor, setDelayFor] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const count = (s: TransportStatus) => transports.filter((t) => t.status === s).length;
  const order: TransportStatus[] = ["delayed", "in_transit", "awaiting_pickup", "planned", "arrived"];
  const sorted = [...transports].sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status));

  return (
    <>
      <PageHeader title="Transport" description="Prevoz vozila od prodavača do naše lokacije u BiH." />
      <MetricStrip
        className="mb-4 sm:grid-cols-4"
        items={[
          { label: "U tranzitu", value: String(count("in_transit")) },
          { label: "Čeka preuzimanje", value: String(count("awaiting_pickup")) },
          { label: "Kasni", value: String(count("delayed")), tone: count("delayed") > 0 ? "danger" : "default" },
          { label: "Stiglo", value: String(count("arrived")) },
        ]}
      />
      <Panel>
        {sorted.length === 0 ? (
          <EmptyState title="Nema evidentiranog transporta" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Vozilo</Th>
                <Th>Relacija</Th>
                <Th>Prevoznik</Th>
                <Th>Očekivani dolazak</Th>
                <Th>Status</Th>
                <Th>Akcija</Th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((t) => {
                const v = vehicles.find((x) => x.id === t.vehicleId);
                const next = nextStatus[t.status];
                return (
                  <tr key={t.id}>
                    <Td>
                      {v ? (
                        <Link href={`/vehicles/${v.id}`} className="font-medium hover:text-accent-strong">
                          {v.brand} {v.model}
                        </Link>
                      ) : (
                        "–"
                      )}
                      <div className="text-xs text-muted">{teamMembers.find((m) => m.id === t.assigneeId)?.name}</div>
                    </Td>
                    <Td className="text-muted">
                      {t.pickupLocation} do {locations.find((l) => l.id === t.destinationLocationId)?.name}
                    </Td>
                    <Td className="text-muted">{t.company}</Td>
                    <Td>{formatDate(t.estimatedArrival)}</Td>
                    <Td>
                      <Badge tone={transportStatusTone[t.status]}>{transportStatusLabels[t.status]}</Badge>
                      {t.delayReason && <div className="mt-1 text-xs text-muted">{t.delayReason}</div>}
                    </Td>
                    <Td>
                      <div className="flex gap-2">
                        {next && (
                          <Button size="sm" onClick={() => updateTransportStatus(t.id, next.to)}>
                            {next.label}
                          </Button>
                        )}
                        {(t.status === "in_transit" || t.status === "awaiting_pickup") && (
                          <Button size="sm" variant="ghost" onClick={() => setDelayFor(t.id)}>
                            Prijavi kašnjenje
                          </Button>
                        )}
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Panel>

      {delayFor && (
        <Modal
          title="Prijava kašnjenja"
          onClose={() => setDelayFor(null)}
          footer={
            <>
              <Button variant="ghost" onClick={() => setDelayFor(null)}>
                Odustani
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  updateTransportStatus(delayFor, "delayed", reason.trim());
                  setDelayFor(null);
                  setReason("");
                }}
              >
                Sačuvaj
              </Button>
            </>
          }
        >
          <Field label="Razlog kašnjenja">
            <Input value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
        </Modal>
      )}
    </>
  );
}
