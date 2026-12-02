// Apex OTR incident. Records live in incident.model.json.
import incidentRecords from './incident.model.json';

export type IncidentPriority = 'low' | 'medium' | 'high';
export type IncidentStatus = 'open' | 'dispatched' | 'in-progress' | 'resolved';
export type DispatchStatus = 'pending' | 'accepted' | 'declined';

export interface IncidentUpdate {
  at: string;
  message: string;
  // Who the note was for: a driver, a provider, or null for an internal update.
  to?: string | null;
}

// The provider's reply to a dispatch, with the estimated time of arrival when they accept.
export interface DispatchRecord {
  providerId: string;
  status: DispatchStatus;
  etaMinutes: number | null;
  respondedAt: string | null;
}

export interface Incident {
  id: string;
  unitNumber: string;
  location: string;
  driverName: string;
  description: string;
  priority: IncidentPriority;
  status: IncidentStatus;
  workOrderId: string | null;
  providerId?: string | null;
  dispatch?: DispatchRecord | null;
  createdAt: string;
  updates: IncidentUpdate[];
}

// JSON cannot carry literal union types, so the seed is cast to the schema here.
export const incidentSeed = incidentRecords as Incident[];
