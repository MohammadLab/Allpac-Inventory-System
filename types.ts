
export enum Category {
  PAPER_CUP = 'Paper Cup',
  PET_CONTAINER = 'PET Container',
  CORRUGATED = 'Corrugated',
  PET_FILM = 'PET Film Roll',
  RAW_MATERIAL = 'Raw Material',
  SUPPLY = 'Supply'
}

export enum WorkOrderStatus {
  PLANNED = 'Planned',
  RUNNING = 'Running',
  COMPLETE = 'Complete'
}

export interface Product {
  id: string;
  sku: string;
  category: Category;
  size: string;
  spec: string;
  caseQty: number; // Pieces per case or Units per pack
  palletQty: number; // Cases per pallet
  machineCompatibility: string[];
  imageUrl?: string;
}

export interface InventoryItem {
  productId: string;
  currentStockPcs: number;
  safetyStockPcs: number;
  location: string;
  lastUpdated: string;
}

export interface FilmRoll {
  id: string;
  productId: string; // SKU reference
  weightKg: number;
  zone: string;
  timestamp: string;
  notes?: string;
  status?: 'active' | 'used';
}

export interface WorkOrder {
  id: string;
  title: string;
  productId: string;
  quantityCases: number;
  machineId: string;
  dueDate: string;
  startDate?: string;
  status: WorkOrderStatus;
}

export interface Machine {
  id: string;
  name: string;
  type: string;
  status: 'Online' | 'Offline' | 'Maintenance';
  notes?: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  type: 'PRODUCTION' | 'SHIPMENT' | 'ADJUST' | 'CONSUMPTION' | 'IMPORT' | 'EXPORT';
  amountPcs: number; // For film rolls, we use this for the weight difference
  timestamp: string;
  reason: string;
  reference?: string;
  metadata?: {
    newWeight?: number;
    usedAmount?: number;
    unit?: string;
  };
}

export interface StockSummary {
  pallets: number;
  cases: number;
  pieces: number;
}
