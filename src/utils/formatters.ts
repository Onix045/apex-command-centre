import type { BadgeTone } from '../components';
import type { IncidentPriority, IncidentStatus, RailUnitStatus, WorkOrderStatus } from '../local-database';

// Turns 'in-progress' into 'In progress' for display.
export const humanize = (value: string) => {
  const words = value.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const priorityTone: Record<IncidentPriority, BadgeTone> = {
  low: 'neutral',
  medium: 'warning',
  high: 'danger',
};

export const incidentStatusTone: Record<IncidentStatus, BadgeTone> = {
  open: 'danger',
  dispatched: 'info',
  'in-progress': 'warning',
  resolved: 'success',
};

export const workOrderStatusTone: Record<WorkOrderStatus, BadgeTone> = {
  queued: 'neutral',
  'in-progress': 'info',
  'ready-to-invoice': 'warning',
  invoiced: 'success',
};

export const railStatusTone: Record<RailUnitStatus, BadgeTone> = {
  ok: 'success',
  alert: 'warning',
  critical: 'danger',
};
