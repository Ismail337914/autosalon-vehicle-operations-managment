import type {
  ActivityRecord,
  AppData,
  InspectionRecord,
  Location,
  Sale,
  TaskItem,
  TeamMember,
  TransportRecord,
  Vehicle,
} from "@/data/types";

const vehicleTemplates = [
  { brand: "BMW", model: "X5 xDrive30d", year: 2026, mileage: 18400, fuel: "Diesel", transmission: "Automatic", power: "286 hp", price: 58900, status: "IN TRANSIT", locationId: "sarajevo", salespersonId: "sp-1" },
  { brand: "Audi", model: "Q5 2.0 TDI", year: 2025, mileage: 23600, fuel: "Diesel", transmission: "Automatic", power: "204 hp", price: 46800, status: "AVAILABLE", locationId: "ljubuski", salespersonId: "sp-2" },
  { brand: "Mercedes-Benz", model: "GLC 220d", year: 2024, mileage: 31800, fuel: "Diesel", transmission: "Automatic", power: "197 hp", price: 44250, status: "INSPECTION", locationId: "banja-luka", salespersonId: "sp-3" },
  { brand: "Volkswagen", model: "Touareg R-Line", year: 2025, mileage: 20550, fuel: "Diesel", transmission: "Automatic", power: "231 hp", price: 53100, status: "PREPARATION", locationId: "ljubuski", salespersonId: "sp-4" },
  { brand: "Škoda", model: "Superb 2.0 TDI", year: 2023, mileage: 57100, fuel: "Diesel", transmission: "Automatic", power: "150 hp", price: 27800, status: "READY FOR DELIVERY", locationId: "sarajevo", salespersonId: "sp-5" },
  { brand: "Porsche", model: "Macan S", year: 2025, mileage: 14200, fuel: "Petrol", transmission: "Automatic", power: "265 hp", price: 74600, status: "RESERVED", locationId: "ljubuski", salespersonId: "sp-6" },
  { brand: "Volvo", model: "XC60 Recharge", year: 2024, mileage: 22450, fuel: "Hybrid", transmission: "Automatic", power: "455 hp", price: 61400, status: "ARRIVED", locationId: "sarajevo", salespersonId: "sp-7" },
  { brand: "Toyota", model: "RAV4 Hybrid", year: 2025, mileage: 19120, fuel: "Hybrid", transmission: "Automatic", power: "218 hp", price: 41200, status: "AVAILABLE", locationId: "banja-luka", salespersonId: "sp-8" },
  { brand: "Peugeot", model: "3008 GT Line", year: 2024, mileage: 28700, fuel: "Diesel", transmission: "Automatic", power: "130 hp", price: 33600, status: "CUSTOMS", locationId: "sarajevo", salespersonId: "sp-9" },
  { brand: "Renault", model: "Megane E-Tech", year: 2025, mileage: 17080, fuel: "Electric", transmission: "Automatic", power: "218 hp", price: 35400, status: "PAYMENT", locationId: "ljubuski", salespersonId: "sp-10" },
  { brand: "BMW", model: "3 Series 330i", year: 2025, mileage: 16040, fuel: "Petrol", transmission: "Automatic", power: "258 hp", price: 43650, status: "AVAILABLE", locationId: "banja-luka", salespersonId: "sp-1" },
  { brand: "Audi", model: "A6 Avant 40 TDI", year: 2024, mileage: 34400, fuel: "Diesel", transmission: "Automatic", power: "204 hp", price: 50120, status: "PURCHASED", locationId: "sarajevo", salespersonId: "sp-2" },
  { brand: "Mercedes-Benz", model: "E-Class 220d", year: 2023, mileage: 48200, fuel: "Diesel", transmission: "Automatic", power: "197 hp", price: 47490, status: "DELIVERED", locationId: "ljubuski", salespersonId: "sp-3" },
  { brand: "Volkswagen", model: "Golf GTI", year: 2025, mileage: 12100, fuel: "Petrol", transmission: "Automatic", power: "245 hp", price: 39500, status: "RESERVED", locationId: "sarajevo", salespersonId: "sp-4" },
  { brand: "Škoda", model: "Octavia RS", year: 2024, mileage: 28350, fuel: "Petrol", transmission: "Manual", power: "245 hp", price: 31800, status: "IN TRANSIT", locationId: "banja-luka", salespersonId: "sp-5" },
  { brand: "Porsche", model: "Cayenne", year: 2026, mileage: 9700, fuel: "Diesel", transmission: "Automatic", power: "340 hp", price: 84200, status: "AVAILABLE", locationId: "ljubuski", salespersonId: "sp-6" },
  { brand: "Volvo", model: "V60 Cross Country", year: 2025, mileage: 24620, fuel: "Hybrid", transmission: "Automatic", power: "310 hp", price: 47900, status: "BLOCKED", locationId: "sarajevo", salespersonId: "sp-7" },
  { brand: "Toyota", model: "Corolla Hybrid", year: 2024, mileage: 26180, fuel: "Hybrid", transmission: "Automatic", power: "140 hp", price: 28400, status: "ARRIVED", locationId: "banja-luka", salespersonId: "sp-8" },
  { brand: "Peugeot", model: "508 SW", year: 2025, mileage: 19380, fuel: "Diesel", transmission: "Automatic", power: "180 hp", price: 33200, status: "READY FOR TRANSPORT", locationId: "ljubuski", salespersonId: "sp-9" },
  { brand: "Renault", model: "Austral E-Tech", year: 2026, mileage: 11800, fuel: "Electric", transmission: "Automatic", power: "214 hp", price: 39600, status: "INSPECTION", locationId: "sarajevo", salespersonId: "sp-10" },
];

const statusCycle: Array<Vehicle["status"]> = [
  "AVAILABLE",
  "RESERVED",
  "CONTRACT",
  "PAYMENT",
  "READY FOR DELIVERY",
  "DELIVERED",
  "IN TRANSIT",
  "ARRIVED",
  "INSPECTION",
  "PREPARATION",
  "AVAILABLE",
  "BLOCKED",
  "REPAIR",
  "CUSTOMS",
  "READY FOR TRANSPORT",
  "PURCHASED",
];

const locationMap = ["ljubuski", "sarajevo", "banja-luka"] as const;

const brandPrefixes: Record<string, string> = {
  BMW: "WBA",
  Audi: "WAU",
  "Mercedes-Benz": "WDB",
  Volkswagen: "WVW",
  "Škoda": "TMB",
  Porsche: "WP0",
  Volvo: "YV1",
  Toyota: "JTE",
  Peugeot: "VF3",
  Renault: "VF1",
};

const generatedVehicles: Vehicle[] = Array.from({ length: 40 }, (_, index) => {
  const template = vehicleTemplates[index % vehicleTemplates.length];
  const seq = String(index + 1).padStart(3, "0");
  const status = statusCycle[index % statusCycle.length];
  const vehicleBrand = template.brand;
  const brandPrefix = brandPrefixes[vehicleBrand] ?? "DEM";

  return {
    id: `veh-${seq}`,
    demoId: `AUTO-DEMO-${seq}`,
    brand: vehicleBrand,
    model: template.model,
    year: template.year + (index % 2),
    mileage: template.mileage + index * 240,
    fuel: template.fuel,
    transmission: template.transmission,
    power: template.power,
    vin: `DEMO-${brandPrefix}-${template.model.replace(/\s+/g, "-").toUpperCase()}-${seq}`,
    purchasePrice: template.price * 0.8,
    transportCost: 1200 + (index % 5) * 180,
    preparationCost: 550 + (index % 6) * 120,
    otherCosts: 220 + (index % 4) * 80,
    salePrice: template.price,
    status,
    locationId: locationMap[index % 3],
    salespersonId: `sp-${((index % 10) + 1).toString()}`,
    image: `/${vehicleBrand.toLowerCase()}-${index + 1}.png`,
    createdAt: "2026-08-12T09:00:00Z",
    updatedAt: new Date(2026, 8, 10 + (index % 18), 10, 30).toISOString(),
    customerId: index % 4 === 0 ? "Customer #10482" : index % 4 === 1 ? "Customer #10517" : index % 4 === 2 ? "Customer #10531" : undefined,
  };
});

const locations: Location[] = [
  { id: "ljubuski", name: "Ljubuški", city: "Ljubuški", manager: "Amar K.", capacity: 214, vehicleIds: generatedVehicles.filter((v) => v.locationId === "ljubuski").map((v) => v.id) },
  { id: "sarajevo", name: "Sarajevo", city: "Sarajevo", manager: "Marko P.", capacity: 260, vehicleIds: generatedVehicles.filter((v) => v.locationId === "sarajevo").map((v) => v.id) },
  { id: "banja-luka", name: "Banja Luka", city: "Banja Luka", manager: "Ivan M.", capacity: 180, vehicleIds: generatedVehicles.filter((v) => v.locationId === "banja-luka").map((v) => v.id) },
];

const teamMembers: TeamMember[] = [
  { id: "sp-1", name: "Lejla H.", role: "Sales Agent", location: "Sarajevo", activeTasks: 4, vehiclesAssigned: 9 },
  { id: "sp-2", name: "Nina R.", role: "Sales Manager", location: "Ljubuški", activeTasks: 5, vehiclesAssigned: 7 },
  { id: "sp-3", name: "Dino S.", role: "Operations Manager", location: "Banja Luka", activeTasks: 3, vehiclesAssigned: 5 },
  { id: "sp-4", name: "Adnan K.", role: "Transport Coordinator", location: "Sarajevo", activeTasks: 8, vehiclesAssigned: 6 },
  { id: "sp-5", name: "Mirza O.", role: "Location Manager", location: "Ljubuški", activeTasks: 2, vehiclesAssigned: 4 },
  { id: "sp-6", name: "Haris V.", role: "Sales Agent", location: "Sarajevo", activeTasks: 4, vehiclesAssigned: 7 },
  { id: "sp-7", name: "Ena T.", role: "Operations Manager", location: "Banja Luka", activeTasks: 6, vehiclesAssigned: 8 },
  { id: "sp-8", name: "Tarik M.", role: "Sales Agent", location: "Ljubuški", activeTasks: 3, vehiclesAssigned: 5 },
  { id: "sp-9", name: "Samir B.", role: "Location Manager", location: "Sarajevo", activeTasks: 4, vehiclesAssigned: 6 },
  { id: "sp-10", name: "Ana P.", role: "Admin", location: "Sarajevo", activeTasks: 1, vehiclesAssigned: 2 },
];

const transportRecords: TransportRecord[] = Array.from({ length: 15 }, (_, index) => {
  const vehicle = generatedVehicles[(index * 3) % generatedVehicles.length];
  const status: TransportRecord["status"] = index % 4 === 0 ? "Delayed" : index % 4 === 1 ? "On Time" : "Arrived";
  const eta = new Date(2026, 8, 18 + index).toISOString();
  return {
    id: `trans-${String(index + 1).padStart(2, "0")}`,
    vehicleId: vehicle.id,
    origin: index % 2 === 0 ? "Germany" : "Austria",
    destination: index % 3 === 0 ? "Sarajevo" : index % 3 === 1 ? "Ljubuški" : "Banja Luka",
    driver: teamMembers[index % teamMembers.length].name,
    company: ["Adria Auto Freight", "Trans Europa Motors", "Balkan Vehicle Transport"][index % 3],
    eta,
    status,
    delayReason: status === "Delayed" ? "Border inspection delay" : undefined,
    currentStage: index % 3 === 0 ? "Customs" : index % 3 === 1 ? "BiH Border" : "Sarajevo",
    updatedAt: new Date(2026, 8, 14, 9 + index).toISOString(),
  };
});

const sales: Sale[] = Array.from({ length: 12 }, (_, index) => {
  const vehicle = generatedVehicles[(index * 2) % generatedVehicles.length];
  const customerIndex = index % 3;
  const customerId = customerIndex === 0 ? "Customer #10482" : customerIndex === 1 ? "Customer #10517" : "Customer #10531";
  const statusList = ["AVAILABLE", "RESERVED", "CONTRACT", "PAYMENT", "READY FOR DELIVERY", "DELIVERED"];
  const status = statusList[index % statusList.length];
  const value = vehicle.salePrice ?? 0;
  return {
    id: `sale-${String(index + 1).padStart(2, "0")}`,
    vehicleId: vehicle.id,
    customerId,
    salespersonId: vehicle.salespersonId,
    status,
    value,
    deposit: value * 0.2,
    remaining: value * 0.8,
    expectedDelivery: new Date(2026, 8, 22 + index).toISOString(),
    daysInStage: 4 + index,
    reservedAt: new Date(2026, 8, 12 + index).toISOString(),
  };
});

const tasks: TaskItem[] = Array.from({ length: 15 }, (_, index) => {
  const vehicle = generatedVehicles[(index * 2 + 1) % generatedVehicles.length];
  const statuses: TaskItem["status"][] = ["To Do", "In Progress", "Completed"];
  return {
    id: `task-${String(index + 1).padStart(2, "0")}`,
    title: [
      "Prepare BMW X5 for delivery",
      "Upload transport documentation",
      "Schedule vehicle inspection",
      "Move Audi Q5 to showroom",
      "Confirm customer payment",
      "Check vehicle service records",
      "Book customs clearance",
      "Arrange registration documents",
      "Update sales reservation",
      "Review delivery checklist",
      "Prepare branded handover pack",
      "Verify mileage records",
      "Coordinate delivery appointment",
      "Resolve inspection issue",
      "Review pending documentation",
    ][index % 15],
    vehicleId: vehicle.id,
    assignee: teamMembers[index % teamMembers.length].name,
    priority: ["Low", "Medium", "High", "Critical"][index % 4] as TaskItem["priority"],
    dueDate: new Date(2026, 8, 17 + index).toISOString(),
    status: statuses[index % statuses.length],
    createdAt: new Date(2026, 8, 10 + index).toISOString(),
  };
});

const activities: ActivityRecord[] = Array.from({ length: 15 }, (_, index) => {
  const vehicle = generatedVehicles[index % generatedVehicles.length];
  const detailChoices = [
    `Status changed: In Transit → Arrived`,
    "Reserved",
    "Inspection completed",
    "Added to inventory",
    "Transport delay detected",
    "Customer payment confirmed",
    "Documentation uploaded",
    "Delivery preparation started",
    "Blocked during inspection",
    "Vehicle transferred to Sarajevo",
  ];
  return {
    id: `activity-${String(index + 1).padStart(2, "0")}`,
    vehicleId: vehicle.id,
    title: `${vehicle.brand} ${vehicle.model}`,
    detail: detailChoices[index % detailChoices.length],
    timestamp: new Date(2026, 8, 10 + index, 9 + (index % 8), 15 + index).toISOString(),
    type: index % 5 === 0 ? "transport" : index % 4 === 0 ? "inspection" : index % 3 === 0 ? "sale" : "status",
  };
});

const inspections: InspectionRecord[] = Array.from({ length: 10 }, (_, index) => {
  const vehicle = generatedVehicles[index % generatedVehicles.length];
  const issueCount = index % 3 === 0 ? 1 : 0;
  const result: InspectionRecord["result"] = issueCount ? "ISSUE FOUND" : "PASSED";
  return {
    id: `insp-${String(index + 1).padStart(2, "0")}`,
    vehicleId: vehicle.id,
    exterior: issueCount && index % 2 === 0 ? "Issue" : "Passed",
    interior: "Passed",
    engine: issueCount && index % 2 === 1 ? "Issue" : "Passed",
    electronics: "Passed",
    tyres: "Passed",
    documentation: issueCount ? "Issue" : "Passed",
    mileage: vehicle.mileage,
    result,
    issue: issueCount ? "Brake inspection required" : undefined,
    completedAt: new Date(2026, 8, 12 + index).toISOString(),
  };
});

export const mockData: AppData = {
  vehicles: generatedVehicles,
  transports: transportRecords,
  sales,
  tasks,
  activities,
  inspections,
  locations,
  teamMembers,
  documents: [
    { id: "doc-1", vehicleId: generatedVehicles[0].id, title: "Purchase Agreement", type: "agreement", status: "Ready" },
    { id: "doc-2", vehicleId: generatedVehicles[1].id, title: "Transport Document", type: "transport", status: "Uploaded" },
    { id: "doc-3", vehicleId: generatedVehicles[2].id, title: "Inspection Report", type: "inspection", status: "Ready" },
    { id: "doc-4", vehicleId: generatedVehicles[3].id, title: "Registration Document", type: "registration", status: "Draft" },
  ],
};

export const dashboardFlowData = [
  { name: "1 Sep", value: 8 },
  { name: "5 Sep", value: 10 },
  { name: "9 Sep", value: 12 },
  { name: "12 Sep", value: 14 },
  { name: "15 Sep", value: 16 },
  { name: "18 Sep", value: 19 },
  { name: "21 Sep", value: 18 },
  { name: "24 Sep", value: 22 },
  { name: "28 Sep", value: 25 },
  { name: "30 Sep", value: 27 },
];

export const salesOverview = {
  "7 days": [12, 16, 15, 18, 21, 20, 26],
  "30 days": [18, 24, 21, 34, 31, 28, 40],
  "90 days": [42, 48, 55, 51, 64, 62, 70],
  "This year": [120, 132, 150, 165, 182, 190, 210],
};

export const statuses = [
  "Available",
  "Reserved",
  "In Transit",
  "Customs",
  "Inspection",
  "Preparation",
  "Ready for Delivery",
  "Delivered",
];

export const validStatusOptions = {
  "IN TRANSIT": ["CUSTOMS", "ARRIVED"],
  ARRIVED: ["INSPECTION"],
  INSPECTION: ["PREPARATION", "BLOCKED"],
  BLOCKED: ["REPAIR"],
  REPAIR: ["INSPECTION"],
  PREPARATION: ["AVAILABLE"],
  AVAILABLE: ["RESERVED"],
  RESERVED: ["CONTRACT", "AVAILABLE"],
  CONTRACT: ["PAYMENT"],
  PAYMENT: ["READY FOR DELIVERY"],
  "READY FOR DELIVERY": ["DELIVERED"],
};

export { generatedVehicles, locations, teamMembers, transportRecords, sales, tasks, activities, inspections };
