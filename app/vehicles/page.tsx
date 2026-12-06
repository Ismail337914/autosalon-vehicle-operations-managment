"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Panel,
  Select,
  Table,
  Td,
  Th,
} from "@/components/ui";
import type { CurrencyCode, FuelType, Transmission, VehicleStatus } from "@/data/types";
import { costsAreEstimates, expectedProfitBam, totalInvestment } from "@/lib/finance";
import { fuelLabels, transmissionLabels, vehicleStatusLabels, vehicleStatusTone } from "@/lib/labels";
import { useAppStore } from "@/lib/store";
import { formatKm, formatMoney } from "@/lib/utils";

const statusOptions = Object.keys(vehicleStatusLabels) as VehicleStatus[];

function AddVehicleModal({ onClose }: { onClose: () => void }) {
  const addVehicle = useAppStore((s) => s.addVehicle);
  const [form, setForm] = useState({
    brand: "",
    model: "",
    year: String(new Date().getFullYear() - 5),
    mileageKm: "",
    fuel: "diesel" as FuelType,
    transmission: "manual" as Transmission,
    vin: "",
    countryOfPurchase: "Njemačka",
    currency: "EUR" as CurrencyCode,
    purchasePrice: "",
    estimatedResalePrice: "",
  });
  const [error, setError] = useState("");
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = () => {
    const year = Number(form.year);
    const mileageKm = Number(form.mileageKm);
    const purchasePrice = Number(form.purchasePrice);
    const estimatedResalePrice = Number(form.estimatedResalePrice);
    if (!form.brand.trim() || !form.model.trim()) return setError("Unesite marku i model.");
    if (!Number.isInteger(year) || year < 1990 || year > new Date().getFullYear() + 1) return setError("Godište nije ispravno.");
    if (!(mileageKm >= 0) || form.mileageKm === "") return setError("Unesite kilometražu.");
    if (!(purchasePrice > 0)) return setError("Unesite nabavnu cijenu veću od nule.");
    if (!(estimatedResalePrice > 0)) return setError("Unesite procijenjenu cijenu preprodaje u KM.");
    if (form.vin.trim() && form.vin.trim().length !== 17) return setError("VIN mora imati 17 znakova.");
    addVehicle({
      brand: form.brand.trim(),
      model: form.model.trim(),
      year,
      mileageKm,
      fuel: form.fuel,
      transmission: form.transmission,
      vin: form.vin.trim().toUpperCase(),
      countryOfPurchase: form.countryOfPurchase,
      currency: form.currency,
      purchasePrice,
      resaleCurrency: "BAM",
      estimatedResalePrice,
    });
    onClose();
  };

  return (
    <Modal
      title="Novo vozilo"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Odustani
          </Button>
          <Button variant="primary" onClick={submit}>
            Dodaj vozilo
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Marka">
          <Input value={form.brand} onChange={set("brand")} />
        </Field>
        <Field label="Model">
          <Input value={form.model} onChange={set("model")} />
        </Field>
        <Field label="Godište">
          <Input inputMode="numeric" value={form.year} onChange={set("year")} />
        </Field>
        <Field label="Kilometraža (km)">
          <Input inputMode="numeric" value={form.mileageKm} onChange={set("mileageKm")} />
        </Field>
        <Field label="Gorivo">
          <Select value={form.fuel} onChange={set("fuel")}>
            {Object.entries(fuelLabels).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Mjenjač">
          <Select value={form.transmission} onChange={set("transmission")}>
            {Object.entries(transmissionLabels).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Zemlja kupovine">
          <Select value={form.countryOfPurchase} onChange={set("countryOfPurchase")}>
            <option>Njemačka</option>
            <option>Austrija</option>
            <option>Švicarska</option>
          </Select>
        </Field>
        <Field label="VIN (nije obavezno)">
          <Input value={form.vin} onChange={set("vin")} maxLength={17} />
        </Field>
        <Field label="Valuta nabave">
          <Select value={form.currency} onChange={set("currency")}>
            <option value="EUR">EUR</option>
            <option value="CHF">CHF</option>
            <option value="BAM">KM</option>
          </Select>
        </Field>
        <Field label="Nabavna cijena">
          <Input inputMode="decimal" value={form.purchasePrice} onChange={set("purchasePrice")} />
        </Field>
      </div>
      <Field label="Procijenjena cijena preprodaje (KM)" hint="Vlastita procjena. Troškove uvoza dodajete kasnije.">
        <Input inputMode="decimal" value={form.estimatedResalePrice} onChange={set("estimatedResalePrice")} />
      </Field>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
    </Modal>
  );
}

function VehiclesList() {
  const params = useSearchParams();
  const vehicles = useAppStore((s) => s.vehicles);
  const locations = useAppStore((s) => s.locations);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>(params.get("status") ?? "all");
  const [adding, setAdding] = useState(false);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter(
      (v) =>
        (status === "all" || v.status === status) &&
        (!q || `${v.brand} ${v.model} ${v.vin}`.toLowerCase().includes(q)),
    );
  }, [vehicles, query, status]);

  return (
    <>
      <PageHeader
        title="Vozila"
        description="Sva vozila u evidenciji, od prijedloga za kupovinu do prodaje."
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" />
            Novo vozilo
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_220px]">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Pretraži po marki, modelu ili VIN-u"
          aria-label="Pretraga vozila"
        />
        <Select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter po statusu">
          <option value="all">Svi statusi</option>
          {statusOptions.map((s) => (
            <option key={s} value={s}>
              {vehicleStatusLabels[s]}
            </option>
          ))}
        </Select>
      </div>

      <Panel>
        {rows.length === 0 ? (
          <EmptyState
            title="Nema vozila za ovaj filter"
            text="Promijenite pretragu ili status, ili dodajte novo vozilo."
            action={
              <Button onClick={() => setAdding(true)}>
                <Plus className="h-4 w-4" />
                Novo vozilo
              </Button>
            }
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Vozilo</Th>
                <Th>Status</Th>
                <Th>Lokacija</Th>
                <Th align="right">Kilometraža</Th>
                <Th align="right">Ukupno uloženo</Th>
                <Th align="right">Procjena prodaje</Th>
                <Th align="right">Očekivana zarada</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => {
                const profit = expectedProfitBam(v);
                return (
                  <tr key={v.id} className="hover:bg-raised/40">
                    <Td>
                      <Link href={`/vehicles/${v.id}`} className="font-medium hover:text-accent-strong">
                        {v.brand} {v.model}
                      </Link>
                      <div className="text-xs text-muted">
                        {v.year}, {fuelLabels[v.fuel]}, {v.countryOfPurchase}
                      </div>
                    </Td>
                    <Td>
                      <Badge tone={vehicleStatusTone[v.status]}>{vehicleStatusLabels[v.status]}</Badge>
                    </Td>
                    <Td className="text-muted">{locations.find((l) => l.id === v.locationId)?.name ?? "Još nije u BiH"}</Td>
                    <Td align="right">{formatKm(v.mileageKm)}</Td>
                    <Td align="right">
                      {formatMoney(totalInvestment(v), v.currency)}
                      {costsAreEstimates(v) && <div className="text-xs text-warn">procjena</div>}
                    </Td>
                    <Td align="right">{formatMoney(v.estimatedResalePrice, v.resaleCurrency)}</Td>
                    <Td align="right" className={profit < 0 ? "text-danger" : "text-ok"}>
                      {formatMoney(profit, "BAM")}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Panel>

      {adding && <AddVehicleModal onClose={() => setAdding(false)} />}
    </>
  );
}

export default function VehiclesPage() {
  return (
    <Suspense>
      <VehiclesList />
    </Suspense>
  );
}
