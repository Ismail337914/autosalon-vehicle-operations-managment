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
  PanelBody,
  Select,
  Table,
  Tabs,
  Td,
  Th,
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
  documentTypeLabels,
  expenseCategoryLabels,
  fuelLabels,
  repairStatusLabels,
  transmissionLabels,
  transportStatusLabels,
  transportStatusTone,
  vehicleStatusLabels,
  vehicleStatusTone,
} from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { cn, formatDate, formatDateTime, formatKm, formatMoney, formatPercent } from "@/lib/utils";

type TabId = "overview" | "financials" | "images" | "documents" | "repairs" | "transport" | "history";

const tabs: Array<{ id: TabId; label: string }> = [
  { id: "overview", label: "Pregled" },
  { id: "financials", label: "Finansije" },
  { id: "images", label: "Slike" },
  { id: "documents", label: "Dokumenti" },
  { id: "repairs", label: "Popravke" },
  { id: "transport", label: "Transport" },
  { id: "history", label: "Historija" },
];

export default function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const store = useAppStore();
  const { vehicles, locations, teamMembers, statusHistory, transports, repairs, documents, changeVehicleStatus, reserveVehicle } = store;
  const vehicle = vehicles.find((v) => v.id === id);

  const [tab, setTab] = useState<TabId>("overview");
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
  const nameOf = (mid?: string) => teamMembers.find((m) => m.id === mid)?.name ?? "–";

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
      price = Number(salePrice);
      if (!(price > 0)) return setError("Unesite stvarnu prodajnu cijenu.");
    }
    if (changeVehicleStatus(vehicle.id, statusModal, { salePrice: price, note: note.trim() || undefined })) closeModals();
  };

  const confirmReserve = () => {
    const dep = Number(deposit || 0);
    if (!customer.trim()) return setError("Unesite ime kupca.");
    if (!(dep >= 0) || dep > vehicle.estimatedResalePrice) return setError("Depozit nije ispravan.");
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
            {nextOptions.map((next) => (
              <Button key={next} variant={next === "archived" ? "ghost" : "primary"} onClick={() => startStatusChange(next)}>
                {next === "reserved" ? "Rezerviši" : `Označi: ${vehicleStatusLabels[next]}`}
              </Button>
            ))}
          </>
        }
      />

      <Panel className="mb-4">
        <ol className="flex overflow-x-auto">
          {path.map((s, i) => {
            const done = i < currentIndex;
            const current = i === currentIndex;
            return (
              <li
                key={s}
                className={cn(
                  "min-w-28 flex-1 border-r border-line px-3 py-2.5 last:border-r-0",
                  current && "bg-raised",
                )}
                aria-current={current ? "step" : undefined}
              >
                <div className={cn("mb-2 h-1 rounded-chip", done || current ? "bg-accent" : "bg-line")} />
                <div className={cn("text-xs", current ? "font-medium text-fg" : done ? "text-muted" : "text-subtle")}>
                  {vehicleStatusLabels[s]}
                </div>
              </li>
            );
          })}
        </ol>
      </Panel>

      <Panel>
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        <PanelBody>
          {tab === "overview" && (
            <div className="grid gap-6 md:grid-cols-2">
              <DetailList
                items={[
                  { label: "Marka i model", value: `${vehicle.brand} ${vehicle.model}` },
                  { label: "Godište", value: vehicle.year },
                  { label: "Kilometraža", value: formatKm(vehicle.mileageKm) },
                  { label: "Gorivo", value: fuelLabels[vehicle.fuel] },
                  { label: "Mjenjač", value: transmissionLabels[vehicle.transmission] },
                  { label: "VIN", value: <span className="font-mono text-[13px]">{vehicle.vin || "–"}</span> },
                ]}
              />
              <DetailList
                items={[
                  { label: "Zemlja kupovine", value: vehicle.countryOfPurchase },
                  { label: "Datum kupovine", value: vehicle.purchaseDate ? formatDate(vehicle.purchaseDate) : "–" },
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
                  { label: "Prodavač", value: nameOf(vehicle.salespersonId) },
                  { label: "Prodato", value: vehicle.soldAt ? formatDate(vehicle.soldAt) : "–" },
                ]}
              />
            </div>
          )}

          {tab === "financials" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <h3 className="text-sm font-semibold">Troškovi nabave</h3>
                  <Badge tone={estimate ? "warn" : "ok"}>{estimate ? "Procjena" : "Potvrđeno"}</Badge>
                </div>
                <DetailList
                  items={[
                    ...costLines(vehicle).map((line) => ({
                      label: expenseCategoryLabels[line.key],
                      value: formatMoney(line.amount, vehicle.currency),
                    })),
                    { label: "Ukupno uloženo", value: <strong>{formatMoney(invested, vehicle.currency)}</strong> },
                  ]}
                />
                {estimate && (
                  <p className="mt-3 text-xs text-muted">
                    Troškovi se smatraju procjenom dok vozilo ne stigne u BiH. Ovo nije zvaničan obračun carine.
                  </p>
                )}
              </div>
              <div>
                <h3 className="mb-3 text-sm font-semibold">Zarada</h3>
                <DetailList
                  items={[
                    { label: "Ukupno uloženo u KM", value: formatMoney(investedBam, "BAM") },
                    { label: "Procjena prodaje", value: formatMoney(vehicle.estimatedResalePrice, vehicle.resaleCurrency) },
                    { label: "Očekivana zarada", value: formatMoney(expected, "BAM") },
                    { label: "Očekivani ROI", value: formatPercent(roiPercent(expected, investedBam)) },
                    ...(actual !== undefined
                      ? [
                          { label: "Stvarna prodajna cijena", value: formatMoney(vehicle.actualSalePrice ?? 0, vehicle.resaleCurrency) },
                          { label: "Ostvarena zarada", value: formatMoney(actual, "BAM") },
                          { label: "Ostvareni ROI", value: formatPercent(roiPercent(actual, investedBam)) },
                        ]
                      : []),
                  ]}
                />
              </div>
            </div>
          )}

          {tab === "images" && (
            <EmptyState
              title="Nema slika"
              text="Učitavanje slika postaje dostupno kad se aplikacija poveže s bazom i prostorom za datoteke."
            />
          )}

          {tab === "documents" &&
            (docs.length === 0 ? (
              <EmptyState title="Nema dokumenata za ovo vozilo" />
            ) : (
              <ul className="divide-y divide-line">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <div>
                      <div className="text-sm">{d.title}</div>
                      <div className="text-xs text-muted">{documentTypeLabels[d.type]}</div>
                    </div>
                    <Badge tone={documentStatusTone[d.status]}>{documentStatusLabels[d.status]}</Badge>
                  </li>
                ))}
              </ul>
            ))}

          {tab === "repairs" &&
            (vehicleRepairs.length === 0 ? (
              <EmptyState title="Nema evidentiranih popravki" />
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>Opis</Th>
                    <Th>Servis</Th>
                    <Th>Status</Th>
                    <Th>Početak</Th>
                    <Th>Završetak</Th>
                  </tr>
                </thead>
                <tbody>
                  {vehicleRepairs.map((r) => (
                    <tr key={r.id}>
                      <Td>{r.description}</Td>
                      <Td className="text-muted">{r.vendor}</Td>
                      <Td>{repairStatusLabels[r.status]}</Td>
                      <Td>{r.startedOn ? formatDate(r.startedOn) : "–"}</Td>
                      <Td>{r.completedOn ? formatDate(r.completedOn) : "–"}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ))}

          {tab === "transport" &&
            (!transport ? (
              <EmptyState title="Transport još nije planiran" />
            ) : (
              <DetailList
                items={[
                  { label: "Status", value: <Badge tone={transportStatusTone[transport.status]}>{transportStatusLabels[transport.status]}</Badge> },
                  { label: "Preuzimanje", value: transport.pickupLocation },
                  { label: "Odredište", value: locations.find((l) => l.id === transport.destinationLocationId)?.name ?? "–" },
                  { label: "Prevoznik", value: transport.company },
                  { label: "Zadužena osoba", value: nameOf(transport.assigneeId) },
                  { label: "Očekivani dolazak", value: formatDate(transport.estimatedArrival) },
                  ...(transport.actualArrival ? [{ label: "Stvarni dolazak", value: formatDate(transport.actualArrival) }] : []),
                  ...(transport.delayReason ? [{ label: "Razlog kašnjenja", value: transport.delayReason }] : []),
                ]}
              />
            ))}

          {tab === "history" && (
            <ol className="divide-y divide-line">
              {history.map((h) => (
                <li key={h.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="text-sm">
                    {h.from ? `${vehicleStatusLabels[h.from]} → ${vehicleStatusLabels[h.to]}` : `Dodato kao: ${vehicleStatusLabels[h.to]}`}
                  </div>
                  <div className="text-xs text-muted">
                    {formatDateTime(h.changedAt)}
                    {h.note ? `, ${h.note}` : ""}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </PanelBody>
      </Panel>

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
