// Apex Shop work order. Records live in work-order.model.json.
// Optional fields are filled in by the Shop workflow; older saved records simply leave them empty.
import workOrderRecords from './work-order.model.json';

export type WorkOrderStatus = 'queued' | 'in-progress' | 'ready-to-invoice' | 'invoiced';

export interface EstimateLine {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Estimate {
  // Total of the lines. Kept on its own so older estimates without lines still show a total.
  amount: number;
  approved: boolean;
  lines?: EstimateLine[];
}

export interface PartUsed {
  partId: string;
  quantity: number;
}

export interface Invoice {
  number: string;
  amount: number;
  issuedAt: string;
}

export interface WorkOrder {
  id: string;
  unitNumber: string;
  source: 'OTR' | 'Direct';
  incidentId: string | null;
  description: string;
  technician: string;
  technicianId?: string | null;
  scheduledAt?: string | null;
  estimate?: Estimate | null;
  partsUsed?: PartUsed[];
  invoice?: Invoice | null;
  status: WorkOrderStatus;
  createdAt: string;
}

export const workOrderSeed = workOrderRecords as WorkOrder[];
