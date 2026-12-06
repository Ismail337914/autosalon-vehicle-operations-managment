import type { CurrencyCode, Vehicle, VehicleStatus } from "@/data/types";

/** BAM is pegged to EUR by the currency board, so this rate is fixed by law. */
export const EUR_TO_BAM = 1.95583;

/**
 * Converts to BAM. CHF has no fixed rate and none is entered yet, so it returns NaN
 * (formatters show "–") rather than inventing a number.
 */
export function toBam(value: number, currency: CurrencyCode): number {
  if (currency === "BAM") return value;
  if (currency === "EUR") return value * EUR_TO_BAM;
  return Number.NaN;
}

/** Vehicles the business owns and has not sold yet. */
export const INVENTORY_STATUSES: VehicleStatus[] = [
  "purchased",
  "awaiting_pickup",
  "in_transportation",
  "customs_processing",
  "arrived_in_bosnia",
  "undergoing_repairs",
  "ready_for_sale",
  "reserved",
];

/** Costs are estimates until the vehicle has actually arrived in Bosnia and Herzegovina. */
const ESTIMATE_STATUSES: VehicleStatus[] = [
  "potential_purchase",
  "purchase_approved",
  "purchased",
  "awaiting_pickup",
  "in_transportation",
  "customs_processing",
];

export function costsAreEstimates(vehicle: Vehicle) {
  return ESTIMATE_STATUSES.includes(vehicle.status);
}

/** Total investment in the vehicle's own currency. */
export function totalInvestment(vehicle: Vehicle) {
  return (
    vehicle.purchasePrice +
    vehicle.transportCost +
    vehicle.customsCost +
    vehicle.vatCost +
    vehicle.repairCost +
    vehicle.otherCosts
  );
}

export function totalInvestmentBam(vehicle: Vehicle) {
  return toBam(totalInvestment(vehicle), vehicle.currency);
}

/** Expected gross profit in BAM, based on the estimated resale price. */
export function expectedProfitBam(vehicle: Vehicle) {
  return toBam(vehicle.estimatedResalePrice, vehicle.resaleCurrency) - totalInvestmentBam(vehicle);
}

/** Actual profit in BAM, only once the vehicle is sold. */
export function actualProfitBam(vehicle: Vehicle) {
  if (vehicle.actualSalePrice === undefined) return undefined;
  return toBam(vehicle.actualSalePrice, vehicle.resaleCurrency) - totalInvestmentBam(vehicle);
}

export function roiPercent(profit: number, investment: number) {
  return investment > 0 ? (profit / investment) * 100 : Number.NaN;
}

/** Cost lines of a vehicle, in the vehicle's own currency. */
export function costLines(vehicle: Vehicle) {
  return [
    { key: "purchase", amount: vehicle.purchasePrice },
    { key: "transport", amount: vehicle.transportCost },
    { key: "customs", amount: vehicle.customsCost },
    { key: "vat", amount: vehicle.vatCost },
    { key: "repair", amount: vehicle.repairCost },
    { key: "other", amount: vehicle.otherCosts },
  ] as const;
}
