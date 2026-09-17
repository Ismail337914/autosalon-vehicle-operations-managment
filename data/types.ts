export type VehicleStatus =
  | "SOURCING"
  | "PURCHASED"
  | "READY FOR TRANSPORT"
  | "IN TRANSIT"
  | "CUSTOMS"
  | "ARRIVED"
  | "INSPECTION"
  | "PREPARATION"
  | "AVAILABLE"
  | "RESERVED"
  | "CONTRACT"
  | "PAYMENT"
  | "READY FOR DELIVERY"
  | "DELIVERED"
  | "BLOCKED"
  | "REPAIR";

export type TaskStatus = "To Do" | "In Progress" | "Completed";
export type TransportStatus = "On Time" | "Delayed" | "Arrived";
export type AlertLevel = "Critical" | "Warning" | "Info";

export interface Location {
  id: string;
  name: string;
  city: string;
  manager: string;
  capacity: number;
  vehicleIds: string[];
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  location: string;
  activeTasks: number;
  vehiclesAssigned: number;
}

export interface Vehicle {
  id: string;
  demoId: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  fuel: string;
  transmission: string;
  power: string;
  vin: string;
  purchasePrice: number;
  transportCost: number;
  preparationCost: number;
  otherCosts: number;
  salePrice?: number;
  status: VehicleStatus;
  locationId: string;
  salespersonId: string;
  image: string;
  createdAt: string;
  updatedAt: string;
  customerId?: string;
}

export interface TransportRecord {
  id: string;
  vehicleId: string;
  origin: string;
  destination: string;
  driver: string;
  company: string;
  eta: string;
  status: TransportStatus;
  delayReason?: string;
  currentStage: string;
  updatedAt: string;
}

export interface Sale {
  id: string;
  vehicleId: string;
  customerId: string;
  salespersonId: string;
  status: string;
  value: number;
  deposit: number;
  remaining: number;
  expectedDelivery: string;
  daysInStage: number;
  reservedAt?: string;
}

export interface TaskItem {
  id: string;
  title: string;
  vehicleId: string;
  assignee: string;
  priority: "Low" | "Medium" | "High" | "Critical";
  dueDate: string;
  status: TaskStatus;
  createdAt: string;
}

export interface InspectionRecord {
  id: string;
  vehicleId: string;
  exterior: "Passed" | "Issue";
  interior: "Passed" | "Issue";
  engine: "Passed" | "Issue";
  electronics: "Passed" | "Issue";
  tyres: "Passed" | "Issue";
  documentation: "Passed" | "Issue";
  mileage: number;
  result: "PASSED" | "ISSUE FOUND";
  issue?: string;
  completedAt: string;
}

export interface ActivityRecord {
  id: string;
  vehicleId?: string;
  title: string;
  detail: string;
  timestamp: string;
  type: "status" | "sale" | "inspection" | "task" | "transport";
}

export interface DocumentItem {
  id: string;
  vehicleId: string;
  title: string;
  type: "agreement" | "transport" | "inspection" | "registration";
  status: "Draft" | "Uploaded" | "Ready";
}

export interface AppData {
  vehicles: Vehicle[];
  transports: TransportRecord[];
  sales: Sale[];
  tasks: TaskItem[];
  activities: ActivityRecord[];
  inspections: InspectionRecord[];
  locations: Location[];
  teamMembers: TeamMember[];
  documents: DocumentItem[];
}

export const vehicleStatusOrder: VehicleStatus[] = [
  "SOURCING",
  "PURCHASED",
  "READY FOR TRANSPORT",
  "IN TRANSIT",
  "CUSTOMS",
  "ARRIVED",
  "INSPECTION",
  "PREPARATION",
  "AVAILABLE",
  "RESERVED",
  "CONTRACT",
  "PAYMENT",
  "READY FOR DELIVERY",
  "DELIVERED",
  "BLOCKED",
  "REPAIR",
];

export const validNextStatuses: Record<VehicleStatus, VehicleStatus[]> = {
  SOURCING: ["PURCHASED"],
  PURCHASED: ["READY FOR TRANSPORT"],
  "READY FOR TRANSPORT": ["IN TRANSIT"],
  "IN TRANSIT": ["CUSTOMS", "ARRIVED"],
  CUSTOMS: ["ARRIVED"],
  ARRIVED: ["INSPECTION"],
  INSPECTION: ["PREPARATION", "BLOCKED"],
  PREPARATION: ["AVAILABLE"],
  AVAILABLE: ["RESERVED"],
  RESERVED: ["CONTRACT", "AVAILABLE"],
  CONTRACT: ["PAYMENT"],
  PAYMENT: ["READY FOR DELIVERY"],
  "READY FOR DELIVERY": ["DELIVERED"],
  DELIVERED: ["DELIVERED"],
  BLOCKED: ["REPAIR"],
  REPAIR: ["INSPECTION"],
};
