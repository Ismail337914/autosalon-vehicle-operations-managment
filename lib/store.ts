import { create } from "zustand";
import { mockData } from "@/data/mockData";
import type {
  AppData,
  SaleStage,
  TaskItem,
  TaskStatus,
  TransportStatus,
  Vehicle,
  VehicleStatus,
} from "@/data/types";
import { validNextStatuses } from "@/data/types";
import { saleStageLabels, vehicleStatusLabels } from "@/lib/labels";

type Toast = { id: string; message: string };

export type NewVehicleInput = Pick<
  Vehicle,
  | "brand"
  | "model"
  | "year"
  | "mileageKm"
  | "fuel"
  | "transmission"
  | "vin"
  | "countryOfPurchase"
  | "currency"
  | "purchasePrice"
  | "resaleCurrency"
  | "estimatedResalePrice"
>;

export type NewTaskInput = Pick<TaskItem, "title" | "vehicleId" | "assigneeId" | "priority" | "dueDate">;

interface AppStore extends AppData {
  toasts: Toast[];
  addVehicle: (input: NewVehicleInput) => string;
  changeVehicleStatus: (vehicleId: string, next: VehicleStatus, extra?: { salePrice?: number; note?: string }) => boolean;
  reserveVehicle: (vehicleId: string, input: { customerName: string; deposit: number; salespersonId: string }) => void;
  advanceSale: (saleId: string) => void;
  createTask: (input: NewTaskInput) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  updateTransportStatus: (transportId: string, status: TransportStatus, delayReason?: string) => void;
  showToast: (message: string) => void;
}

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

const nextSaleStage: Partial<Record<SaleStage, SaleStage>> = {
  reserved: "contract",
  contract: "payment",
  payment: "delivered",
};

export const useAppStore = create<AppStore>()((set, get) => ({
  ...mockData,
  toasts: [],

  showToast: (message) => {
    const id = uid("toast");
    set((state) => ({ toasts: [...state.toasts, { id, message }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })), 3500);
  },

  addVehicle: (input) => {
    const now = new Date().toISOString();
    const id = uid("veh");
    const vehicle: Vehicle = {
      ...input,
      id,
      transportCost: 0,
      customsCost: 0,
      vatCost: 0,
      repairCost: 0,
      otherCosts: 0,
      status: "potential_purchase",
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      vehicles: [vehicle, ...state.vehicles],
      statusHistory: [{ id: uid("sh"), vehicleId: id, to: "potential_purchase", changedAt: now }, ...state.statusHistory],
      activities: [
        { id: uid("act"), vehicleId: id, type: "status", detail: `${input.brand} ${input.model}: dodato u evidenciju`, timestamp: now },
        ...state.activities,
      ],
    }));
    get().showToast(`${input.brand} ${input.model} je dodat u evidenciju.`);
    return id;
  },

  changeVehicleStatus: (vehicleId, next, extra) => {
    const vehicle = get().vehicles.find((item) => item.id === vehicleId);
    if (!vehicle) return false;
    if (!validNextStatuses[vehicle.status].includes(next)) {
      get().showToast("Ova promjena statusa nije dozvoljena.");
      return false;
    }

    const now = new Date().toISOString();
    const transport = get().transports.find((item) => item.vehicleId === vehicleId);
    const name = `${vehicle.brand} ${vehicle.model}`;

    set((state) => ({
      vehicles: state.vehicles.map((item) =>
        item.id !== vehicleId
          ? item
          : {
              ...item,
              status: next,
              updatedAt: now,
              purchaseDate: next === "purchased" ? now : item.purchaseDate,
              soldAt: next === "sold" ? now : item.soldAt,
              actualSalePrice:
                next === "sold" ? (extra?.salePrice ?? item.actualSalePrice ?? item.estimatedResalePrice) : item.actualSalePrice,
              locationId: next === "arrived_in_bosnia" ? (transport?.destinationLocationId ?? item.locationId) : item.locationId,
            },
      ),
      statusHistory: [
        { id: uid("sh"), vehicleId, from: vehicle.status, to: next, changedAt: now, note: extra?.note },
        ...state.statusHistory,
      ],
      activities: [
        {
          id: uid("act"),
          vehicleId,
          type: "status",
          detail: `${name}: ${vehicleStatusLabels[vehicle.status]} → ${vehicleStatusLabels[next]}`,
          timestamp: now,
        },
        ...state.activities,
      ],
      // A cancelled reservation removes the open sale; a completed sale closes it.
      sales:
        vehicle.status === "reserved" && next === "ready_for_sale"
          ? state.sales.filter((sale) => sale.vehicleId !== vehicleId)
          : next === "sold"
            ? state.sales.map((sale) =>
                sale.vehicleId === vehicleId
                  ? { ...sale, stage: "delivered" as const, stageSince: now, price: extra?.salePrice ?? sale.price }
                  : sale,
              )
            : state.sales,
    }));

    get().showToast(`${name}: ${vehicleStatusLabels[next]}.`);
    return true;
  },

  reserveVehicle: (vehicleId, input) => {
    const vehicle = get().vehicles.find((item) => item.id === vehicleId);
    if (!vehicle || vehicle.status !== "ready_for_sale") return;
    const now = new Date().toISOString();
    set((state) => ({
      sales: [
        {
          id: uid("sal"),
          vehicleId,
          customerName: input.customerName,
          salespersonId: input.salespersonId,
          stage: "reserved",
          price: vehicle.estimatedResalePrice,
          deposit: input.deposit,
          currency: vehicle.resaleCurrency,
          stageSince: now,
        },
        ...state.sales,
      ],
      activities: [
        {
          id: uid("act"),
          vehicleId,
          type: "sale",
          detail: `${vehicle.brand} ${vehicle.model}: rezervisano za ${input.customerName}`,
          timestamp: now,
        },
        ...state.activities,
      ],
    }));
    get().changeVehicleStatus(vehicleId, "reserved");
  },

  advanceSale: (saleId) => {
    const sale = get().sales.find((item) => item.id === saleId);
    if (!sale) return;
    const next = nextSaleStage[sale.stage];
    if (!next) return;

    if (next === "delivered") {
      get().changeVehicleStatus(sale.vehicleId, "sold", { salePrice: sale.price });
      return;
    }

    const now = new Date().toISOString();
    const vehicle = get().vehicles.find((item) => item.id === sale.vehicleId);
    set((state) => ({
      sales: state.sales.map((item) => (item.id === saleId ? { ...item, stage: next, stageSince: now } : item)),
      activities: [
        {
          id: uid("act"),
          vehicleId: sale.vehicleId,
          type: "sale",
          detail: `${vehicle ? `${vehicle.brand} ${vehicle.model}` : "Vozilo"}: prodaja prelazi u fazu „${saleStageLabels[next]}“`,
          timestamp: now,
        },
        ...state.activities,
      ],
    }));
    get().showToast(`Prodaja je u fazi „${saleStageLabels[next]}“.`);
  },

  createTask: (input) => {
    const now = new Date().toISOString();
    set((state) => ({
      tasks: [{ ...input, id: uid("tsk"), status: "todo", createdAt: now }, ...state.tasks],
      activities: [
        { id: uid("act"), vehicleId: input.vehicleId, type: "task", detail: `Novi zadatak: ${input.title}`, timestamp: now },
        ...state.activities,
      ],
    }));
    get().showToast("Zadatak je kreiran.");
  },

  updateTaskStatus: (taskId, status) => {
    set((state) => ({ tasks: state.tasks.map((task) => (task.id === taskId ? { ...task, status } : task)) }));
  },

  updateTransportStatus: (transportId, status, delayReason) => {
    const transport = get().transports.find((item) => item.id === transportId);
    if (!transport) return;
    const now = new Date().toISOString();
    set((state) => ({
      transports: state.transports.map((item) =>
        item.id === transportId
          ? {
              ...item,
              status,
              delayReason: status === "delayed" ? delayReason || "Razlog nije naveden" : undefined,
              actualArrival: status === "arrived" ? now : undefined,
              updatedAt: now,
            }
          : item,
      ),
    }));

    // Keep the vehicle lifecycle in step with its transport.
    const vehicle = get().vehicles.find((item) => item.id === transport.vehicleId);
    if (vehicle) {
      if (status === "arrived" && (vehicle.status === "in_transportation" || vehicle.status === "customs_processing")) {
        get().changeVehicleStatus(vehicle.id, "arrived_in_bosnia");
      } else if (status === "in_transit" && vehicle.status === "awaiting_pickup") {
        get().changeVehicleStatus(vehicle.id, "in_transportation");
      }
    }
  },
}));
