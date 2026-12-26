"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  Badge,
  Button,
  DetailList,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Panel,
  Select,
  MetricStrip,
  PanelBody,
  PanelHeader,
} from "@/components/ui";
import { journeyPath, validNextStatuses, type VehicleStatus } from "@/data/types";
import {
  actualProfitBam,
  costLines,
  costsAreEstimates,
  expectedProfitBam,
  roiPercent,
  totalInvestment,
  totalInvestmentBam,
} from "@/lib/finance";
import {
  documentStatusLabels,
  documentStatusTone,
  expenseCategoryLabels,
  fuelLabels,
  repairStatusLabels,
  transmissionLabels,
  transportStatusLabels,
  transportStatusTone,
  vehicleStatusLabels,
  vehicleStatusTone,
} from "@/lib/labels";
import { parseNumber } from "@/lib/parse-number";
import { useAppStore } from "@/lib/store";
import { formatDate, formatDateTime, formatKm, formatMoney, formatPercent } from "@/lib/utils";

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <details className="group overflow-hidden rounded-panel border border-line bg-panel">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium hover:bg-raised/40">
        {title}
        <span className="text-[13px] font-normal text-muted">{count}</span>
      </summary>
      <div className="border-t border-line p-4">{children}</div>
    </details>
  );
}

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const store = useAppStore();
  const { vehicles, locations, teamMembers, statusHistory, transports, repairs, documents, changeVehicleStatus, reserveVehicle } = store;
  const vehicle = vehicles.find((v) => v.id === id);

  const [statusModal, setStatusModal] = useState<VehicleStatus | null>(null);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [salePrice, setSalePrice] = useState("");
  const [note, setNote] = useState("");
  const [customer, setCustomer] = useState("");
  const [deposit, setDeposit] = useState("");
  const [salesperson, setSalesperson] = useState("");
  const [error, setError] = useState("");

  if (!vehicle) {
    return (
      <Panel>
        <EmptyState
          title="Vozilo nije pronađeno"
          text="Moguće je da je uklonjeno ili da adresa nije ispravna."
          action={
            <Link href="/vehicles">
              <Button>Nazad na vozila</Button>
            </Link>
          }
        />
      </Panel>
    );
  }

  const history = statusHistory.filter((h) => h.vehicleId === vehicle.id).sort((a, b) => b.changedAt.localeCompare(a.changedAt));
  const transport = transports.find((t) => t.vehicleId === vehicle.id);
  const vehicleRepairs = repairs.filter((r) => r.vehicleId === vehicle.id);
  const docs = documents.filter((d) => d.vehicleId === vehicle.id);
  const location = locations.find((l) => l.id === vehicle.locationId);
  const salespeople = teamMembers.filter((m) => m.role === "sales" || m.role === "manager" || m.role === "owner");
  const visited = new Set(history.map((h) => h.to));
  const path = journeyPath.filter((s) => s !== "undergoing_repairs" || visited.has(s) || vehicle.status === s);
  const currentIndex = path.indexOf(vehicle.status);
  const nextOptions = validNextStatuses[vehicle.status];

  const invested = totalInvestment(vehicle);
  const investedBam = totalInvestmentBam(vehicle);
  const expected = expectedProfitBam(vehicle);
  const actual = actualProfitBam(vehicle);
  const estimate = costsAreEstimates(vehicle);

  const closeModals = () => {
    setStatusModal(null);
    setReserveOpen(false);
    setError("");
    setNote("");
  };

  const startStatusChange = (next: VehicleStatus) => {
    if (next === "reserved") {
      setSalesperson(salespeople[0]?.id ?? "");
      setReserveOpen(true);
    } else {
      setSalePrice(next === "sold" ? String(vehicle.estimatedResalePrice) : "");
      setStatusModal(next);
    }
  };

  const confirmStatus = () => {
    if (!statusModal) return;
    let price: number | undefined;
    if (statusModal === "sold") {
      // 0, empty (null) and unclear text (NaN) are all refused.
      price = parseNumber(salePrice) || undefined;
      if (!price) return setError("Unesite stvarnu prodajnu cijenu, npr. 35.000.");
    }
    if (changeVehicleStatus(vehicle.id, statusModal, { salePrice: price, note: note.trim() || undefined })) closeModals();
  };

  const confirmReserve = () => {
    const dep = parseNumber(deposit) ?? 0;
    if (!customer.trim()) return setError("Unesite ime kupca.");
    if (!(dep >= 0) || dep > vehicle.estimatedResalePrice) return setError("Depozit nije ispravan. Primjer: 1.000 ili 1.000,50.");
    if (!salesperson) return setError("Odaberite prodavača.");
    reserveVehicle(vehicle.id, { customerName: customer.trim(), deposit: dep, salespersonId: salesperson });
    setCustomer("");
    setDeposit("");
    closeModals();
  };

  return (
    <>
      <div className="mb-3 text-[13px] text-muted">
        <Link href="/vehicles" className="hover:text-fg">
          Vozila
        </Link>{" "}
        / {vehicle.brand} {vehicle.model}
      </div>
      <PageHeader
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
        description={`${formatKm(vehicle.mileageKm)}, ${fuelLabels[vehicle.fuel]}, ${transmissionLabels[vehicle.transmission]}`}
        actions={
          <>
            <Badge tone={vehicleStatusTone[vehicle.status]} className="self-center">
              {vehicleStatusLabels[vehicle.status]}
            </Badge>
            {nextOptions.map((next, i) => (
              <Button key={next} variant={i === 0 && next !== "archived" ? "primary" : "ghost"} onClick={() => startStatusChange(next)}>
                {next === "reserved" ? "Rezerviši" : next === "archived" ? "Arhiviraj" : `Sljedeće: ${vehicleStatusLabels[next]}`}
              </Button>
            ))}
          </>
        }
      />

      <Panel className="mb-4">
        <div className="px-4 py-3">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium">{vehicleStatusLabels[vehicle.status]}</span>
            <span className="text-[13px] text-muted">
              Korak {Math.max(currentIndex, 0) + 1} od {path.length}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${((Math.max(currentIndex, 0) + 1) / path.length) * 100}%` }}
            />
          </div>
        </div>
      </Panel>

      <MetricStrip
        className="mb-4 sm:grid-cols-3"
        items={[
          { label: "Uloženo", value: formatMoney(investedBam, "BAM"), hint: estimate ? "procjena troškova" : "potvrđeni troškovi" },
          { label: "Cijena prodaje", value: formatMoney(vehicle.actualSalePrice ?? vehicle.estimatedResalePrice, vehicle.resaleCurrency) },
          {
            label: actual !== undefined ? "Zarada" : "Očekivana zarada",
            value: formatMoney(actual ?? expected, "BAM"),
            hint: `ROI ${formatPercent(roiPercent(actual ?? expected, investedBam))}`,
            tone: (actual ?? expected) >= 0 ? "ok" : "danger",
          },
        ]}
      />

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <Panel>
          <PanelHeader title="Podaci o vozilu" />
          <PanelBody>
            <DetailList
              items={[
                { label: "Godište", value: vehicle.year },
                { label: "Kilometraža", value: formatKm(vehicle.mileageKm) },
                { label: "Gorivo", value: fuelLabels[vehicle.fuel] },
                { label: "Mjenjač", value: transmissionLabels[vehicle.transmission] },
                { label: "Kupljeno u", value: vehicle.countryOfPurchase },
                {
                  label: "Lokacija",
                  value: location ? (
                    <Link href={`/locations/${location.id}`} className="text-accent-strong hover:underline">
                      {location.name}
                    </Link>
                  ) : (
                    "Još nije u BiH"
                  ),
                },
              ]}
            />
          </PanelBody>
        </Panel>
        <Panel>
          <PanelHeader title="Troškovi" />
          <PanelBody>
            <DetailList
              items={[
                ...costLines(vehicle)
                  .filter((l) => l.amount > 0)
                  .map((l) => ({ label: expenseCategoryLabels[l.key], value: formatMoney(l.amount, vehicle.currency) })),
                { label: "Ukupno", value: <strong>{formatMoney(invested, vehicle.currency)}</strong> },
              ]}
            />
            {estimate && (
              <p className="mt-3 text-xs text-muted">Procjena dok vozilo ne stigne u BiH. Nije zvaničan obračun carine.</p>
            )}
          </PanelBody>
        </Panel>
      </div>

      <div className="grid gap-2">
        <Section title="Transport" count={transport ? 1 : 0}>
          {transport ? (
            <DetailList
              items={[
                { label: "Status", value: <Badge tone={transportStatusTone[transport.status]}>{transportStatusLabels[transport.status]}</Badge> },
                { label: "Prevoznik", value: transport.company },
                { label: "Očekivani dolazak", value: formatDate(transport.estimatedArrival) },
                ...(transport.delayReason ? [{ label: "Razlog kašnjenja", value: transport.delayReason }] : []),
              ]}
            />
          ) : (
            <p className="text-[13px] text-muted">Transport još nije planiran.</p>
          )}
        </Section>
        <Section title="Popravke" count={vehicleRepairs.length}>
          {vehicleRepairs.length === 0 ? (
            <p className="text-[13px] text-muted">Nema evidentiranih popravki.</p>
          ) : (
            <ul className="divide-y divide-line">
              {vehicleRepairs.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                  <div>
                    <div className="text-sm">{r.description}</div>
                    <div className="text-xs text-muted">{r.vendor}</div>
                  </div>
                  <span className="text-[13px] text-muted">{repairStatusLabels[r.status]}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Dokumenti" count={docs.length}>
          {docs.length === 0 ? (
            <p className="text-[13px] text-muted">Nema dokumenata.</p>
          ) : (
            <ul className="divide-y divide-line">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-2 first:pt-0 last:pb-0">
                  <span className="text-sm">{d.title}</span>
                  <Badge tone={documentStatusTone[d.status]}>{documentStatusLabels[d.status]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Historija" count={history.length}>
          <ol className="divide-y divide-line">
            {history.map((h) => (
              <li key={h.id} className="py-2 first:pt-0 last:pb-0">
                <div className="text-sm">
                  {h.from ? `${vehicleStatusLabels[h.from]} → ${vehicleStatusLabels[h.to]}` : `Dodato: ${vehicleStatusLabels[h.to]}`}
                </div>
                <div className="text-xs text-muted">
                  {formatDateTime(h.changedAt)}
                  {h.note ? `, ${h.note}` : ""}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      </div>

      {statusModal && (
        <Modal
          title={`Promjena statusa: ${vehicleStatusLabels[statusModal]}`}
          onClose={closeModals}
          footer={
            <>
              <Button variant="ghost" onClick={closeModals}>
                Odustani
              </Button>
              <Button variant="primary" onClick={confirmStatus}>
                Potvrdi
              </Button>
            </>
          }
        >
          {statusModal === "sold" && (
            <Field label={`Stvarna prodajna cijena (${vehicle.resaleCurrency === "BAM" ? "KM" : vehicle.resaleCurrency})`}>
              <Input inputMode="decimal" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} />
            </Field>
          )}
          <Field label="Napomena (nije obavezno)">
            <Input value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}
        </Modal>
      )}

      {reserveOpen && (
        <Modal
          title="Rezervacija vozila"
          onClose={closeModals}
          footer={
            <>
              <Button variant="ghost" onClick={closeModals}>
                Odustani
              </Button>
              <Button variant="primary" onClick={confirmReserve}>
                Rezerviši
              </Button>
            </>
          }
        >
          <Field label="Ime kupca">
            <Input value={customer} onChange={(e) => setCustomer(e.target.value)} />
          </Field>
          <Field label="Depozit (KM)" hint={`Cijena vozila: ${formatMoney(vehicle.estimatedResalePrice, vehicle.resaleCurrency)}`}>
            <Input inputMode="decimal" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
          </Field>
          <Field label="Prodavač">
            <Select value={salesperson} onChange={(e) => setSalesperson(e.target.value)}>
              {salespeople.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          {error && (
            <p role="alert" className="text-[13px] text-danger">
              {error}
            </p>
          )}
        </Modal>
      )}
    </>
  );
}
