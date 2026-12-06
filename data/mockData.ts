import type {
  ActivityRecord,
  AppData,
  DocumentItem,
  FuelType,
  Location,
  Repair,
  Sale,
  StatusHistoryEntry,
  TaskItem,
  TaskPriority,
  TaskStatus,
  TeamMember,
  Transmission,
  TransportRecord,
  Vehicle,
  VehicleStatus,
} from "@/data/types";
import { journeyPath } from "@/data/types";
import { EUR_TO_BAM } from "@/lib/finance";
import { documentTypeLabels, vehicleStatusLabels } from "@/lib/labels";

// Demonstration data only. Amounts follow simple deterministic patterns; they are
// NOT customs or tax calculations. All names are fictional.

const DAY = 86_400_000;
const STEP_DAYS = 5;
const DEMO_TODAY = Date.UTC(2026, 11, 6, 9);
const at = (ms: number) => new Date(ms).toISOString();

const locations: Location[] = [
  { id: "ljubuski", name: "Ljubuški", city: "Ljubuški", managerId: "tm-5", capacity: 40 },
  { id: "sarajevo", name: "Sarajevo", city: "Sarajevo", managerId: "tm-2", capacity: 60 },
  { id: "banja-luka", name: "Banja Luka", city: "Banja Luka", managerId: "tm-4", capacity: 30 },
];

const teamMembers: TeamMember[] = [
  { id: "tm-1", name: "Armin Delić", role: "owner", locationId: "sarajevo" },
  { id: "tm-2", name: "Lejla Hadžić", role: "manager", locationId: "sarajevo" },
  { id: "tm-3", name: "Nina Ramić", role: "sales", locationId: "ljubuski" },
  { id: "tm-4", name: "Dino Selimović", role: "operations", locationId: "banja-luka" },
  { id: "tm-5", name: "Adnan Kovač", role: "operations", locationId: "ljubuski" },
  { id: "tm-6", name: "Mirza Osmanović", role: "sales", locationId: "sarajevo" },
  { id: "tm-7", name: "Ena Tahirović", role: "finance", locationId: "sarajevo" },
];

interface Template {
  brand: string;
  model: string;
  year: number;
  mileageKm: number;
  engineCc?: number;
  fuel: FuelType;
  transmission: Transmission;
  horsepower: number;
  bodyType: string;
  color: string;
  country: string;
  purchaseEur: number;
  status: VehicleStatus;
}

const templates: Template[] = [
  { brand: "BMW", model: "320d xDrive", year: 2021, mileageKm: 94200, engineCc: 1995, fuel: "diesel", transmission: "automatic", horsepower: 190, bodyType: "Limuzina", color: "Crna", country: "Njemačka", purchaseEur: 21900, status: "sold" },
  { brand: "Audi", model: "A4 Avant 2.0 TDI", year: 2020, mileageKm: 118500, engineCc: 1968, fuel: "diesel", transmission: "automatic", horsepower: 150, bodyType: "Karavan", color: "Siva", country: "Njemačka", purchaseEur: 18400, status: "sold" },
  { brand: "Volkswagen", model: "Golf 8 2.0 TDI", year: 2021, mileageKm: 76300, engineCc: 1968, fuel: "diesel", transmission: "manual", horsepower: 115, bodyType: "Hatchback", color: "Bijela", country: "Njemačka", purchaseEur: 17200, status: "sold" },
  { brand: "Škoda", model: "Octavia Combi 2.0 TDI", year: 2022, mileageKm: 82100, engineCc: 1968, fuel: "diesel", transmission: "automatic", horsepower: 150, bodyType: "Karavan", color: "Srebrena", country: "Austrija", purchaseEur: 17900, status: "sold" },
  { brand: "Mercedes-Benz", model: "C 220 d", year: 2020, mileageKm: 109800, engineCc: 1950, fuel: "diesel", transmission: "automatic", horsepower: 194, bodyType: "Limuzina", color: "Crna", country: "Njemačka", purchaseEur: 23400, status: "ready_for_sale" },
  { brand: "Volvo", model: "XC60 B4", year: 2021, mileageKm: 69400, engineCc: 1969, fuel: "diesel", transmission: "automatic", horsepower: 197, bodyType: "SUV", color: "Plava", country: "Njemačka", purchaseEur: 28900, status: "ready_for_sale" },
  { brand: "BMW", model: "X3 xDrive20d", year: 2020, mileageKm: 101300, engineCc: 1995, fuel: "diesel", transmission: "automatic", horsepower: 190, bodyType: "SUV", color: "Siva", country: "Austrija", purchaseEur: 27600, status: "ready_for_sale" },
  { brand: "Audi", model: "Q5 40 TDI", year: 2021, mileageKm: 88700, engineCc: 1968, fuel: "diesel", transmission: "automatic", horsepower: 204, bodyType: "SUV", color: "Bijela", country: "Njemačka", purchaseEur: 30400, status: "ready_for_sale" },
  { brand: "Toyota", model: "RAV4 Hybrid", year: 2021, mileageKm: 64500, engineCc: 2487, fuel: "hybrid", transmission: "automatic", horsepower: 222, bodyType: "SUV", color: "Crvena", country: "Njemačka", purchaseEur: 27100, status: "reserved" },
  { brand: "Peugeot", model: "3008 1.5 BlueHDi", year: 2021, mileageKm: 71200, engineCc: 1499, fuel: "diesel", transmission: "automatic", horsepower: 130, bodyType: "SUV", color: "Siva", country: "Njemačka", purchaseEur: 17800, status: "reserved" },
  { brand: "Renault", model: "Megane E-Tech", year: 2022, mileageKm: 41800, fuel: "electric", transmission: "automatic", horsepower: 220, bodyType: "Hatchback", color: "Plava", country: "Njemačka", purchaseEur: 22300, status: "undergoing_repairs" },
  { brand: "Škoda", model: "Superb Combi 2.0 TDI", year: 2019, mileageKm: 134600, engineCc: 1968, fuel: "diesel", transmission: "automatic", horsepower: 190, bodyType: "Karavan", color: "Crna", country: "Austrija", purchaseEur: 16900, status: "undergoing_repairs" },
  { brand: "Volkswagen", model: "Passat Variant 2.0 TDI", year: 2020, mileageKm: 121400, engineCc: 1968, fuel: "diesel", transmission: "automatic", horsepower: 150, bodyType: "Karavan", color: "Siva", country: "Njemačka", purchaseEur: 17400, status: "customs_processing" },
  { brand: "Mercedes-Benz", model: "GLC 220 d", year: 2020, mileageKm: 98600, engineCc: 1950, fuel: "diesel", transmission: "automatic", horsepower: 194, bodyType: "SUV", color: "Bijela", country: "Njemačka", purchaseEur: 31800, status: "in_transportation" },
  { brand: "BMW", model: "520d Touring", year: 2021, mileageKm: 87900, engineCc: 1995, fuel: "diesel", transmission: "automatic", horsepower: 190, bodyType: "Karavan", color: "Crna", country: "Njemačka", purchaseEur: 29700, status: "in_transportation" },
  { brand: "Audi", model: "A6 Avant 40 TDI", year: 2021, mileageKm: 79300, engineCc: 1968, fuel: "diesel", transmission: "automatic", horsepower: 204, bodyType: "Karavan", color: "Siva", country: "Austrija", purchaseEur: 33200, status: "awaiting_pickup" },
  { brand: "Opel", model: "Astra 1.5 CDTI", year: 2021, mileageKm: 58700, engineCc: 1499, fuel: "diesel", transmission: "manual", horsepower: 122, bodyType: "Hatchback", color: "Bijela", country: "Njemačka", purchaseEur: 12800, status: "purchase_approved" },
  { brand: "Ford", model: "Kuga 2.0 EcoBlue", year: 2021, mileageKm: 72400, engineCc: 1995, fuel: "diesel", transmission: "automatic", horsepower: 150, bodyType: "SUV", color: "Plava", country: "Austrija", purchaseEur: 19600, status: "potential_purchase" },
];

const VIN_PREFIX: Record<string, string> = {
  BMW: "WBA",
  Audi: "WAU",
  "Mercedes-Benz": "WDD",
  Volkswagen: "WVW",
  "Škoda": "TMB",
  Volvo: "YV1",
  Toyota: "JTM",
  Peugeot: "VF3",
  Renault: "VF1",
  Opel: "W0V",
  Ford: "WF0",
};

// Vehicles that went through (or are in) a repair shop.
const repairIndexes = new Set([1, 5, 8, 10, 11]);
const locationIds = ["ljubuski", "sarajevo", "banja-luka"];
const salesIds = ["tm-3", "tm-6"];
const opsIds = ["tm-4", "tm-5"];

function stepsFor(status: VehicleStatus, hadRepairs: boolean): VehicleStatus[] {
  const end = journeyPath.indexOf(status);
  return journeyPath
    .slice(0, end + 1)
    .filter((step) => step !== "undergoing_repairs" || status === "undergoing_repairs" || hadRepairs);
}

const vehicles: Vehicle[] = [];
const statusHistory: StatusHistoryEntry[] = [];

templates.forEach((t, i) => {
  const id = `veh-${String(i + 1).padStart(3, "0")}`;
  const hadRepairs = repairIndexes.has(i);
  const steps = stepsFor(t.status, hadRepairs);
  const createdMs = Date.UTC(2026, 5 + Math.floor(i / 3), 2 + ((i * 7) % 18), 9);
  const dateOf = (status: VehicleStatus) => {
    const k = steps.indexOf(status);
    return k < 0 ? undefined : at(createdMs + k * STEP_DAYS * DAY);
  };

  steps.forEach((step, k) => {
    statusHistory.push({
      id: `sh-${id}-${k}`,
      vehicleId: id,
      from: k > 0 ? steps[k - 1] : undefined,
      to: step,
      changedAt: at(createdMs + k * STEP_DAYS * DAY),
    });
  });

  const transportCost = (t.country === "Austrija" ? 700 : 800) + (i % 4) * 60;
  const customsCost = 950 + ((i * 173) % 700);
  const vatCost = 1900 + ((i * 311) % 1800);
  const repairCost = hadRepairs ? 450 + ((i * 97) % 900) : 0;
  const otherCosts = 150 + (i % 3) * 70;
  const investmentEur = t.purchaseEur + transportCost + customsCost + vatCost + repairCost + otherCosts;
  const estimatedResalePrice =
    Math.round((investmentEur * EUR_TO_BAM * (1.11 + (i % 4) * 0.03)) / 100) * 100;
  const arrived = steps.includes("arrived_in_bosnia");

  vehicles.push({
    id,
    brand: t.brand,
    model: t.model,
    year: t.year,
    mileageKm: t.mileageKm,
    engineCc: t.engineCc,
    fuel: t.fuel,
    transmission: t.transmission,
    horsepower: t.horsepower,
    bodyType: t.bodyType,
    color: t.color,
    vin: `${VIN_PREFIX[t.brand]}TEST${String(i + 1).padStart(2, "0")}${String(480000 + i * 1373).padStart(8, "0")}`,
    countryOfPurchase: t.country,
    purchaseDate: dateOf("purchased"),
    soldAt: dateOf("sold"),
    currency: "EUR",
    purchasePrice: t.purchaseEur,
    transportCost,
    customsCost,
    vatCost,
    repairCost,
    otherCosts,
    resaleCurrency: "BAM",
    estimatedResalePrice,
    actualSalePrice:
      t.status === "sold"
        ? Math.round((estimatedResalePrice * (0.97 + (i % 3) * 0.01)) / 100) * 100
        : undefined,
    status: t.status,
    locationId: arrived ? locationIds[i % 3] : undefined,
    salespersonId: arrived ? salesIds[i % 2] : undefined,
    createdAt: at(createdMs),
    updatedAt: at(createdMs + (steps.length - 1) * STEP_DAYS * DAY),
  });
});

const transports: TransportRecord[] = [];
const pickupCities: Record<string, string[]> = {
  "Njemačka": ["München", "Stuttgart", "Frankfurt", "Köln"],
  "Austrija": ["Salzburg", "Beč", "Linz"],
};
const companies = ["Adria Auto Transport", "Balkan Car Logistics", "Trans Europa Vozila"];
const firstTransportIndex = journeyPath.indexOf("awaiting_pickup");

vehicles.forEach((v, i) => {
  const pathIndex = journeyPath.indexOf(v.status);
  if (pathIndex < firstTransportIndex) return;

  let status: TransportRecord["status"] = "arrived";
  let delayReason: string | undefined;
  if (v.status === "awaiting_pickup") status = "awaiting_pickup";
  else if (v.status === "in_transportation" || v.status === "customs_processing") status = "in_transit";
  if (i === 13) {
    status = "delayed";
    delayReason = "Zastoj na graničnom prelazu";
  }

  const arrivedAt = statusHistory.find((h) => h.vehicleId === v.id && h.to === "arrived_in_bosnia")?.changedAt;
  const cities = pickupCities[v.countryOfPurchase] ?? ["Evropa"];
  transports.push({
    id: `trn-${String(transports.length + 1).padStart(2, "0")}`,
    vehicleId: v.id,
    pickupLocation: `${cities[i % cities.length]}, ${v.countryOfPurchase}`,
    destinationLocationId: locationIds[i % 3],
    company: companies[i % companies.length],
    assigneeId: opsIds[i % 2],
    status,
    estimatedArrival: arrivedAt ?? at(Date.parse(v.updatedAt) + 6 * DAY),
    actualArrival: status === "arrived" ? arrivedAt : undefined,
    delayReason,
    updatedAt: v.updatedAt,
  });
});

const customers = ["Emir Hodžić", "Amela Begić", "Nermin Softić", "Jasmin Kovačević", "Sanela Mujić", "Davor Babić"];
const sales: Sale[] = [];
let customerIndex = 0;

vehicles.forEach((v, i) => {
  if (v.status !== "sold" && v.status !== "reserved") return;
  const price = v.actualSalePrice ?? v.estimatedResalePrice;
  const reservedAt = statusHistory.find((h) => h.vehicleId === v.id && h.to === "reserved")?.changedAt;
  const stage: Sale["stage"] = v.status === "sold" ? "delivered" : i === 8 ? "contract" : "reserved";
  sales.push({
    id: `sal-${String(sales.length + 1).padStart(2, "0")}`,
    vehicleId: v.id,
    customerName: customers[customerIndex++ % customers.length],
    salespersonId: v.salespersonId ?? "tm-3",
    stage,
    price,
    deposit: Math.round((price * 0.1) / 100) * 100,
    currency: v.resaleCurrency,
    stageSince: stage === "delivered" ? (v.soldAt ?? v.updatedAt) : (reservedAt ?? v.updatedAt),
  });
});

const taskSeeds: Array<{ v: number; title: string; assignee: string; priority: TaskPriority; status: TaskStatus; dueIn: number }> = [
  { v: 15, title: "Dogovoriti termin preuzimanja kod prodavca", assignee: "tm-4", priority: "high", status: "in_progress", dueIn: 3 },
  { v: 14, title: "Pratiti isporuku i javiti procijenjeni dolazak", assignee: "tm-5", priority: "medium", status: "todo", dueIn: 2 },
  { v: 13, title: "Kontaktirati prevoznika zbog kašnjenja", assignee: "tm-4", priority: "critical", status: "todo", dueIn: 0 },
  { v: 12, title: "Pripremiti dokumentaciju za carinjenje", assignee: "tm-5", priority: "high", status: "in_progress", dueIn: 1 },
  { v: 11, title: "Naručiti dijelove za klima uređaj", assignee: "tm-4", priority: "medium", status: "in_progress", dueIn: 4 },
  { v: 10, title: "Pregledati završene radove na kočnicama", assignee: "tm-5", priority: "high", status: "todo", dueIn: 2 },
  { v: 7, title: "Fotografisati vozilo i objaviti oglas", assignee: "tm-6", priority: "medium", status: "todo", dueIn: 3 },
  { v: 6, title: "Provjeriti servisnu historiju prije oglasa", assignee: "tm-3", priority: "low", status: "completed", dueIn: -4 },
  { v: 9, title: "Pripremiti ugovor o prodaji", assignee: "tm-3", priority: "high", status: "in_progress", dueIn: 2 },
  { v: 8, title: "Potvrditi uplatu druge rate", assignee: "tm-7", priority: "high", status: "todo", dueIn: 1 },
  { v: 16, title: "Odobriti nabavku nakon provjere cijene", assignee: "tm-2", priority: "high", status: "todo", dueIn: 1 },
  { v: 17, title: "Provjeriti historiju vozila prije odobrenja", assignee: "tm-2", priority: "medium", status: "todo", dueIn: 5 },
];

const tasks: TaskItem[] = taskSeeds.map((seed, index) => ({
  id: `tsk-${String(index + 1).padStart(2, "0")}`,
  title: seed.title,
  vehicleId: vehicles[seed.v].id,
  assigneeId: seed.assignee,
  priority: seed.priority,
  status: seed.status,
  dueDate: at(DEMO_TODAY + seed.dueIn * DAY),
  createdAt: at(DEMO_TODAY + (seed.dueIn - 5) * DAY),
}));

const repairSeeds: Array<{ v: number; description: string; vendor: string; status: Repair["status"] }> = [
  { v: 1, description: "Servis, zamjena ulja i filtera", vendor: "Auto servis Hadžić", status: "completed" },
  { v: 5, description: "Poliranje i sitne limarske popravke", vendor: "Limarija Begović", status: "completed" },
  { v: 8, description: "Zamjena prednjih guma", vendor: "Vulkanizer Kovač", status: "completed" },
  { v: 10, description: "Zamjena kočionih pločica i diskova", vendor: "Auto servis Hadžić", status: "in_progress" },
  { v: 11, description: "Popravak klima uređaja", vendor: "Klima servis Delić", status: "in_progress" },
];

const repairs: Repair[] = repairSeeds.map((seed, index) => {
  const vehicle = vehicles[seed.v];
  const startedOn = statusHistory.find((h) => h.vehicleId === vehicle.id && h.to === "undergoing_repairs")?.changedAt;
  return {
    id: `rep-${String(index + 1).padStart(2, "0")}`,
    vehicleId: vehicle.id,
    description: seed.description,
    vendor: seed.vendor,
    status: seed.status,
    startedOn,
    completedOn: seed.status === "completed" && startedOn ? at(Date.parse(startedOn) + 3 * DAY) : undefined,
  };
});

const documents: DocumentItem[] = [];
vehicles.forEach((v) => {
  const pathIndex = journeyPath.indexOf(v.status);
  const push = (type: DocumentItem["type"], status: DocumentItem["status"]) =>
    documents.push({ id: `doc-${v.id}-${type}`, vehicleId: v.id, type, title: documentTypeLabels[type], status });
  if (pathIndex >= journeyPath.indexOf("purchased")) push("purchase_agreement", "ready");
  if (transports.some((t) => t.vehicleId === v.id)) {
    push("transport", v.status === "awaiting_pickup" || v.status === "in_transportation" ? "uploaded" : "ready");
  }
  if (pathIndex >= journeyPath.indexOf("customs_processing")) {
    push("customs", pathIndex >= journeyPath.indexOf("arrived_in_bosnia") ? "ready" : "uploaded");
  }
  if (pathIndex >= journeyPath.indexOf("ready_for_sale")) {
    push("registration", v.status === "ready_for_sale" ? "draft" : "ready");
  }
});

const vehicleName = (id: string) => {
  const v = vehicles.find((item) => item.id === id);
  return v ? `${v.brand} ${v.model}` : "Vozilo";
};

const activities: ActivityRecord[] = [...statusHistory]
  .sort((a, b) => (a.changedAt < b.changedAt ? 1 : -1))
  .slice(0, 24)
  .map((entry) => ({
    id: `act-${entry.id}`,
    vehicleId: entry.vehicleId,
    type: "status" as const,
    detail: `${vehicleName(entry.vehicleId)}: ${entry.from ? vehicleStatusLabels[entry.from] : "Dodato"} → ${vehicleStatusLabels[entry.to]}`,
    timestamp: entry.changedAt,
  }));

export const mockData: AppData = {
  vehicles,
  statusHistory,
  transports,
  repairs,
  sales,
  tasks,
  activities,
  locations,
  teamMembers,
  documents,
};
