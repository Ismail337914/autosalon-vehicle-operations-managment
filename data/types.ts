// Types mirror the Supabase schema (snake_case there, camelCase here).

export type CurrencyCode = "BAM" | "EUR" | "CHF";

export type AppRole = "owner" | "manager" | "sales" | "operations" | "finance";

export type VehicleStatus =
  | "potential_purchase"
  | "purchase_approved"
  | "purchased"
  | "awaiting_pickup"
  | "in_transportation"
  | "customs_processing"
  | "arrived_in_bosnia"
  | "undergoing_repairs"
  | "ready_for_sale"
  | "reserved"
  | "sold"
  | "archived";

export type FuelType = "diesel" | "petrol" | "hybrid" | "electric";
export type Transmission = "manual" | "automatic";

export type TaskStatus = "todo" | "in_progress" | "completed";
export type TaskPriority = "low" | "medium" | "high" | "critical";
export type TransportStatus = "planned" | "awaiting_pickup" | "in_transit" | "delayed" | "arrived";
export type RepairStatus = "planned" | "in_progress" | "completed";
export type SaleStage = "reserved" | "contract" | "payment" | "delivered";
export type DocumentStatus = "draft" | "uploaded" | "ready";
export type DocumentType = "purchase_agreement" | "transport" | "customs" | "registration";

export interface Location {
  id: string;
  name: string;
  city: string;
  managerId: string;
  capacity: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: AppRole;
  locationId: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  mileageKm: number;
  engineCc?: number;
  fuel: FuelType;
  transmission: Transmission;
  horsepower?: number;
  bodyType?: string;
  color?: string;
  vin: string;
  countryOfPurchase: string;
  purchaseDate?: string;
  soldAt?: string;
  /** Currency of the purchase price and all acquisition costs below. */
  currency: CurrencyCode;
  purchasePrice: number;
  transportCost: number;
  customsCost: number;
  vatCost: number;
  repairCost: number;
  otherCosts: number;
  /** Resale prices are kept in their own currency (normally BAM). */
  resaleCurrency: CurrencyCode;
  estimatedResalePrice: number;
  actualSalePrice?: number;
  status: VehicleStatus;
  /** Empty until the vehicle has arrived in Bosnia and Herzegovina. */
  locationId?: string;
  salespersonId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StatusHistoryEntry {
  id: string;
  vehicleId: string;
  from?: VehicleStatus;
  to: VehicleStatus;
  changedAt: string;
  note?: string;
}

export interface TransportRecord {
  id: string;
  vehicleId: string;
  pickupLocation: string;
  destinationLocationId: string;
  company: string;
  assigneeId: string;
  status: TransportStatus;
  estimatedArrival: string;
  actualArrival?: string;
  delayReason?: string;
  updatedAt: string;
}

export interface Repair {
  id: string;
  vehicleId: string;
  description: string;
  vendor: string;
  status: RepairStatus;
  startedOn?: string;
  completedOn?: string;
}

export interface Sale {
  id: string;
  vehicleId: string;
  customerName: string;
  salespersonId: string;
  stage: SaleStage;
  price: number;
  deposit: number;
  currency: CurrencyCode;
  stageSince: string;
}

export interface TaskItem {
  id: string;
  title: string;
  vehicleId?: string;
  assigneeId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
}

export interface ActivityRecord {
  id: string;
  vehicleId?: string;
  type: "status" | "sale" | "task" | "transport";
  detail: string;
  timestamp: string;
}

export interface DocumentItem {
  id: string;
  vehicleId: string;
  type: DocumentType;
  title: string;
  status: DocumentStatus;
}

export interface AppData {
  vehicles: Vehicle[];
  statusHistory: StatusHistoryEntry[];
  transports: TransportRecord[];
  repairs: Repair[];
  sales: Sale[];
  tasks: TaskItem[];
  activities: ActivityRecord[];
  locations: Location[];
  teamMembers: TeamMember[];
  documents: DocumentItem[];
}

export const validNextStatuses: Record<VehicleStatus, VehicleStatus[]> = {
  potential_purchase: ["purchase_approved", "archived"],
  purchase_approved: ["purchased", "archived"],
  purchased: ["awaiting_pickup"],
  awaiting_pickup: ["in_transportation"],
  in_transportation: ["customs_processing", "arrived_in_bosnia"],
  customs_processing: ["arrived_in_bosnia"],
  arrived_in_bosnia: ["undergoing_repairs", "ready_for_sale"],
  undergoing_repairs: ["ready_for_sale"],
  ready_for_sale: ["reserved", "undergoing_repairs", "archived"],
  reserved: ["sold", "ready_for_sale"],
  sold: ["archived"],
  archived: [],
};

/** Main path shown on the vehicle journey strip. Repairs are shown only when the vehicle went through them. */
export const journeyPath: VehicleStatus[] = [
  "potential_purchase",
  "purchase_approved",
  "purchased",
  "awaiting_pickup",
  "in_transportation",
  "customs_processing",
  "arrived_in_bosnia",
  "undergoing_repairs",
  "ready_for_sale",
  "reserved",
  "sold",
];
