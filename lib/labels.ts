import type {
  AppRole,
  DocumentStatus,
  DocumentType,
  FuelType,
  RepairStatus,
  SaleStage,
  TaskPriority,
  TaskStatus,
  Transmission,
  TransportStatus,
  VehicleStatus,
} from "@/data/types";

export type Tone = "neutral" | "accent" | "ok" | "warn" | "danger" | "info";

export const vehicleStatusLabels: Record<VehicleStatus, string> = {
  potential_purchase: "Moguća kupovina",
  purchase_approved: "Kupovina odobrena",
  purchased: "Kupljeno",
  awaiting_pickup: "Čeka preuzimanje",
  in_transportation: "U transportu",
  customs_processing: "Carinjenje",
  arrived_in_bosnia: "Stiglo u BiH",
  undergoing_repairs: "Na popravci",
  ready_for_sale: "Spremno za prodaju",
  reserved: "Rezervisano",
  sold: "Prodato",
  archived: "Arhivirano",
};

export const vehicleStatusTone: Record<VehicleStatus, Tone> = {
  potential_purchase: "neutral",
  purchase_approved: "info",
  purchased: "info",
  awaiting_pickup: "info",
  in_transportation: "info",
  customs_processing: "warn",
  arrived_in_bosnia: "accent",
  undergoing_repairs: "warn",
  ready_for_sale: "ok",
  reserved: "accent",
  sold: "neutral",
  archived: "neutral",
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  todo: "Za uraditi",
  in_progress: "U toku",
  completed: "Završeno",
};

export const taskPriorityLabels: Record<TaskPriority, string> = {
  low: "Nizak",
  medium: "Srednji",
  high: "Visok",
  critical: "Kritičan",
};

export const taskPriorityTone: Record<TaskPriority, Tone> = {
  low: "neutral",
  medium: "info",
  high: "warn",
  critical: "danger",
};

export const transportStatusLabels: Record<TransportStatus, string> = {
  planned: "Planirano",
  awaiting_pickup: "Čeka preuzimanje",
  in_transit: "U tranzitu",
  delayed: "Kasni",
  arrived: "Stiglo",
};

export const transportStatusTone: Record<TransportStatus, Tone> = {
  planned: "neutral",
  awaiting_pickup: "info",
  in_transit: "info",
  delayed: "warn",
  arrived: "ok",
};

export const repairStatusLabels: Record<RepairStatus, string> = {
  planned: "Planirano",
  in_progress: "U toku",
  completed: "Završeno",
};

export const saleStageLabels: Record<SaleStage, string> = {
  reserved: "Rezervisano",
  contract: "Ugovor",
  payment: "Plaćanje",
  delivered: "Isporučeno",
};

export const fuelLabels: Record<FuelType, string> = {
  diesel: "Dizel",
  petrol: "Benzin",
  hybrid: "Hibrid",
  electric: "Električni",
};

export const transmissionLabels: Record<Transmission, string> = {
  manual: "Manuelni",
  automatic: "Automatski",
};

export const roleLabels: Record<AppRole, string> = {
  owner: "Vlasnik",
  manager: "Menadžer",
  sales: "Prodaja",
  operations: "Operacije",
  finance: "Finansije",
};

export const documentTypeLabels: Record<DocumentType, string> = {
  purchase_agreement: "Ugovor o kupovini",
  transport: "Transportni dokument",
  customs: "Carinska dokumentacija",
  registration: "Registracija",
};

export const documentStatusLabels: Record<DocumentStatus, string> = {
  draft: "Nacrt",
  uploaded: "Učitano",
  ready: "Spremno",
};

export const documentStatusTone: Record<DocumentStatus, Tone> = {
  draft: "neutral",
  uploaded: "info",
  ready: "ok",
};

export const expenseCategoryLabels = {
  purchase: "Kupovina",
  transport: "Transport",
  customs: "Carina",
  vat: "PDV",
  repair: "Popravke",
  other: "Ostalo",
} as const;
