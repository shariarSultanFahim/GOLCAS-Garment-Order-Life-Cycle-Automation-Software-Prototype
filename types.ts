export enum WorkflowStep {
  CREATED = 'CREATED',
  ACCESSORIES = 'ACCESSORIES',
  PATTERN = 'PATTERN',
  CUTTING = 'CUTTING',
  PRINTING = 'PRINTING', // Conditional
  SEWING = 'SEWING',
  QC = 'QC',
  FINISHING = 'FINISHING',
  COMPLETED = 'COMPLETED'
}

export enum UserRole {
  MERCHANDISER = 'Merchandiser',
  STORE_MANAGER = 'Store Manager',
  PATTERN_MASTER = 'Pattern Master',
  CUTTER = 'Cutter',
  TAILOR = 'Tailor',
  QC_INSPECTOR = 'QC Inspector',
  FINISHER = 'Finisher',
  ADMIN = 'Admin'
}

export interface Employee {
  id: string;
  name: string;
  role: UserRole;
  phone: string;
  email: string;
  status: 'ACTIVE' | 'INACTIVE';
  joinedDate: string;
}

export interface Customer {
  id: string;
  name: string; // Matches Batch.clientName
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  status: 'ACTIVE' | 'INACTIVE';
  joinedDate: string;
}

export enum InventoryCategory {
  FABRIC = 'FABRIC',
  ACCESSORY = 'ACCESSORY',
  MATERIAL = 'MATERIAL'
}

export interface VendorSupply {
  id: string;
  name: string;
  price: number;
  unit: string;
}

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  supplies: VendorSupply[]; 
}

export interface VendorOffer {
  vendorId: string;
  vendorName: string;
  pricePerUnit: number;
  currency: string;
  availableDate: string; // ISO Date
}

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string; // e.g., 'meters', 'yards', 'pieces', 'gross'
  description?: string;
  vendors?: VendorOffer[]; // Available external suppliers
  lastUpdated: string;
}

export interface Batch {
  id: string;
  clientName: string;
  date: string; // Order Date
  startDate: string; // Production Start Date
  deliveryDate: string; // Deadline
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  totalStyles: number;
}

export interface PatternCutDetails {
  id: string;
  fabricAllocationId: string; // Link to specific fabric allocation
  cutType: string; // e.g., "Body Block", "Sleeve", "Collar"
  description: string;
  quantity: number;
  remarks: string;
}

export interface SewingStyleDetails {
  id: string;
  patternId: string; // Link to specific pattern part
  styleName: string; // e.g., "French Seam", "Overlock"
  remarks: string;
}

export interface CuttingOutput {
  patternId: string;
  actualCutQty: number;
}

export interface SourcingAllocation {
  id: string;
  itemId: string; // Inventory Item ID
  itemName: string;
  category: InventoryCategory;
  sourceType: 'INVENTORY' | 'VENDOR';
  sourceName: string; // Vendor Name or 'INVENTORY'
  allocatedQuantity?: number; // Qty sourced
}

export interface SubBatch {
  id: string;
  batchId: string;
  styleName: string;
  description?: string;
  currentStep: WorkflowStep;
  isPrintRequired: boolean;
  isWashRequired: boolean;
  quantity: number; // Target production quantity for this style
  
  // Sourcing - Multi-item support
  sourcingAllocations?: SourcingAllocation[];

  // Pattern
  patternReady?: boolean;
  patternDetails?: PatternCutDetails[];

  // Cutting
  assignedCutter?: string; // Name of the Cutting Master
  cutPieces?: number; // Total pieces
  cuttingOutputs?: CuttingOutput[]; // Detailed breakdown by pattern

  // Sewing
  sewingDetails?: SewingStyleDetails[];
  
  lastUpdated: string;
}

export interface StepLog {
  id: string;
  subBatchId: string;
  step: WorkflowStep;
  action: string;
  timestamp: string;
  user: string;
}

export interface Notification {
  id: string;
  type: 'WARNING' | 'ERROR' | 'INFO';
  message: string;
  link: string;
  timestamp: string;
}