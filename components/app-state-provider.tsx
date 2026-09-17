"use client";

import { mockData } from "@/data/mockData";
import type { ActivityRecord, Sale, TaskItem, TaskStatus, Vehicle, VehicleStatus } from "@/data/types";
import { createContext, useContext, useMemo, useState } from "react";

type Toast = {
  id: string;
  message: string;
};

const initialState = mockData;

type AppStoreValue = {
  vehicles: Vehicle[];
  transports: typeof initialState.transports;
  sales: Sale[];
  tasks: TaskItem[];
  activities: ActivityRecord[];
  inspections: typeof initialState.inspections;
  locations: typeof initialState.locations;
  teamMembers: typeof initialState.teamMembers;
  documents: typeof initialState.documents;
  toasts: Toast[];
  updateVehicleStatus: (vehicleId: string, nextStatus: VehicleStatus) => void;
  reserveVehicle: (vehicleId: string, customerId: string, deposit: number, salespersonId: string) => void;
  createTask: (task: Omit<TaskItem, "id" | "createdAt">) => void;
  updateTaskStatus: (taskId: string, nextStatus: TaskStatus) => void;
  updateTransportStatus: (transportId: string, nextStatus: "On Time" | "Delayed" | "Arrived", delayReason?: string) => void;
  completeInspection: (vehicleId: string, issueText?: string) => void;
  addActivity: (activity: Omit<ActivityRecord, "id">) => void;
  showToast: (message: string) => void;
};

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [vehicles, setVehicles] = useState(initialState.vehicles);
  const [transports, setTransports] = useState(initialState.transports);
  const [sales, setSales] = useState(initialState.sales);
  const [tasks, setTasks] = useState(initialState.tasks);
  const [activities, setActivities] = useState(initialState.activities);
  const [inspections, setInspections] = useState(initialState.inspections);
  const [locations, setLocations] = useState(initialState.locations);
  const [teamMembers] = useState(initialState.teamMembers);
  const [documents] = useState(initialState.documents);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3000);
  };

  const addActivity = (activity: Omit<ActivityRecord, "id">) => {
    setActivities((prev) => [{ id: `activity-${Date.now()}`, ...activity }, ...prev]);
  };

  const updateVehicleStatus = (vehicleId: string, nextStatus: VehicleStatus) => {
    setVehicles((prev) =>
      prev.map((vehicle) => {
        if (vehicle.id !== vehicleId) return vehicle;
        const previous = vehicle.status;
        const updatedVehicle = {
          ...vehicle,
          status: nextStatus,
          updatedAt: new Date().toISOString(),
          locationId: nextStatus === "ARRIVED" ? "sarajevo" : vehicle.locationId,
        };
        const activity: Omit<ActivityRecord, "id"> = {
          vehicleId: vehicle.id,
          title: `${vehicle.brand} ${vehicle.model}`,
          detail: `Status changed: ${previous} → ${nextStatus}`,
          timestamp: new Date().toISOString(),
          type: "status",
        };
        addActivity(activity);
        showToast(`${vehicle.brand} ${vehicle.model} status updated to ${nextStatus}.`);
        return updatedVehicle;
      }),
    );

    setLocations((prev) =>
      prev.map((location) => {
        if (location.id === "sarajevo") {
          return {
            ...location,
            vehicleIds: [...new Set([...location.vehicleIds, vehicleId])],
          };
        }
        return {
          ...location,
          vehicleIds: location.vehicleIds.filter((id) => id !== vehicleId),
        };
      }),
    );
  };

  const reserveVehicle = (vehicleId: string, customerId: string, deposit: number, salespersonId: string) => {
    setVehicles((prev) =>
      prev.map((vehicle) =>
        vehicle.id === vehicleId
          ? { ...vehicle, status: "RESERVED", updatedAt: new Date().toISOString(), customerId }
          : vehicle,
      ),
    );

    setSales((prev) => {
      const existing = prev.find((sale) => sale.vehicleId === vehicleId);
      if (existing) {
        return prev.map((sale) =>
          sale.vehicleId === vehicleId
            ? {
                ...sale,
                status: "RESERVED",
                customerId,
                salespersonId,
                deposit,
                remaining: sale.value - deposit,
              }
            : sale,
        );
      }
      const vehicle = vehicles.find((item) => item.id === vehicleId);
      const nextSale: Sale = {
        id: `sale-${Date.now()}`,
        vehicleId,
        customerId,
        salespersonId,
        status: "RESERVED",
        value: vehicle?.salePrice ?? 0,
        deposit,
        remaining: (vehicle?.salePrice ?? 0) - deposit,
        expectedDelivery: new Date(Date.now() + 12 * 86400000).toISOString(),
        daysInStage: 1,
        reservedAt: new Date().toISOString(),
      };
      return [nextSale, ...prev];
    });

    addActivity({
      vehicleId,
      title: "Vehicle reserved",
      detail: `${customerId} reservation confirmed`,
      timestamp: new Date().toISOString(),
      type: "sale",
    });
    showToast(`Vehicle reserved for ${customerId}.`);
  };

  const createTask = (task: Omit<TaskItem, "id" | "createdAt">) => {
    const nextTask: TaskItem = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [nextTask, ...prev]);
    addActivity({
      vehicleId: task.vehicleId,
      title: task.title,
      detail: "Task created",
      timestamp: new Date().toISOString(),
      type: "task",
    });
    showToast(`Task created: ${task.title}.`);
  };

  const updateTaskStatus = (taskId: string, nextStatus: TaskStatus) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, status: nextStatus } : task)),
    );
    addActivity({
      title: "Task updated",
      detail: `Status changed to ${nextStatus}`,
      timestamp: new Date().toISOString(),
      type: "task",
    });
    showToast(`Task status updated to ${nextStatus}.`);
  };

  const updateTransportStatus = (
    transportId: string,
    nextStatus: "On Time" | "Delayed" | "Arrived",
    delayReason?: string,
  ) => {
    setTransports((prev) =>
      prev.map((transport) =>
        transport.id === transportId
          ? {
              ...transport,
              status: nextStatus,
              delayReason: nextStatus === "Delayed" ? delayReason ?? "Border inspection delay" : undefined,
              updatedAt: new Date().toISOString(),
            }
          : transport,
      ),
    );
    addActivity({
      title: "Transport update",
      detail: nextStatus === "Delayed" ? `Delay detected: ${delayReason ?? "Border inspection delay"}` : `Transport status updated to ${nextStatus}`,
      timestamp: new Date().toISOString(),
      type: "transport",
    });
    showToast(`Transport status updated to ${nextStatus}.`);
  };

  const completeInspection = (vehicleId: string, issueText?: string) => {
    const hasIssue = Boolean(issueText);
    setInspections((prev) => [
      {
        id: `insp-${Date.now()}`,
        vehicleId,
        exterior: hasIssue ? "Issue" : "Passed",
        interior: hasIssue ? "Issue" : "Passed",
        engine: hasIssue ? "Issue" : "Passed",
        electronics: "Passed",
        tyres: "Passed",
        documentation: hasIssue ? "Issue" : "Passed",
        mileage: 0,
        result: hasIssue ? "ISSUE FOUND" : "PASSED",
        issue: hasIssue ? issueText : undefined,
        completedAt: new Date().toISOString(),
      },
      ...prev,
    ]);

    setVehicles((prev) =>
      prev.map((vehicle) => {
        if (vehicle.id !== vehicleId) return vehicle;
        return {
          ...vehicle,
          status: hasIssue ? "BLOCKED" : "PREPARATION",
          updatedAt: new Date().toISOString(),
        };
      }),
    );

    addActivity({
      vehicleId,
      title: "Inspection completed",
      detail: hasIssue ? `Issue found: ${issueText}` : "Inspection passed",
      timestamp: new Date().toISOString(),
      type: "inspection",
    });
    showToast(hasIssue ? `Inspection issue found for vehicle ${vehicleId}.` : "Inspection passed.");
  };

  const value = useMemo<AppStoreValue>(
    () => ({
      vehicles,
      transports,
      sales,
      tasks,
      activities,
      inspections,
      locations,
      teamMembers,
      documents,
      toasts,
      updateVehicleStatus,
      reserveVehicle,
      createTask,
      updateTaskStatus,
      updateTransportStatus,
      completeInspection,
      addActivity,
      showToast,
    }),
    [activities, documents, inspections, locations, sales, tasks, teamMembers, toasts, transports, vehicles],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error("useAppStore must be used within AppStateProvider");
  }
  return context;
}
