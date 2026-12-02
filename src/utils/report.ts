// Operations report built from the sample data across all four apps. Pure functions, no network call.
// The AI page shows it; a real report service would replace buildReport with its own query.
import type { FollowUp, Incident, InventoryPart, RailUnit, Technician, WorkOrder } from '../local-database';

export interface ReportInput {
  incidents: Incident[];
  workOrders: WorkOrder[];
  railUnits: RailUnit[];
  parts: InventoryPart[];
  followUps: FollowUp[];
  technicians: Technician[];
}

export interface ReportSection {
  title: string;
  lines: string[];
}

export interface OperationsReport {
  sections: ReportSection[];
  // Business actions suggested by the data, most urgent first.
  actions: string[];
}

const LOW_BATTERY = 40;

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const average = (values: number[]) => (values.length ? Math.round(sum(values) / values.length) : 0);
const percent = (part: number, whole: number) => (whole ? Math.round((100 * part) / whole) : 0);
const list = (items: string[]) => items.join(', ');

export function buildReport(data: ReportInput): OperationsReport {
  const now = Date.now();
  const total = data.incidents.length;
  const open = data.incidents.filter((i) => i.status !== 'resolved');
  const highOpen = open.filter((i) => i.priority === 'high');
  const undispatchedHigh = highOpen.filter((i) => !i.dispatch);
  const dispatched = data.incidents.filter((i) => i.dispatch);
  const accepted = dispatched.filter((i) => i.dispatch?.status === 'accepted');
  const declined = dispatched.filter((i) => i.dispatch?.status === 'declined');
  const pendingReply = dispatched.filter((i) => i.dispatch?.status === 'pending');
  const etas = accepted.map((i) => i.dispatch?.etaMinutes ?? 0);
  const byStatus = (status: Incident['status']) => percent(data.incidents.filter((i) => i.status === status).length, total);
  const convertedRate = percent(data.incidents.filter((i) => i.workOrderId).length, total);

  const activeOrders = data.workOrders.filter((o) => o.status !== 'invoiced');
  const readyToInvoice = data.workOrders.filter((o) => o.status === 'ready-to-invoice');
  const invoiced = data.workOrders.filter((o) => o.invoice);
  const invoicedTotal = sum(invoiced.map((o) => o.invoice?.amount ?? 0));
  const awaitingApproval = data.workOrders.filter((o) => o.estimate && !o.estimate.approved && o.status !== 'invoiced');
  const lowStock = data.parts.filter((p) => p.stock <= p.reorderLevel);

  const workload = data.technicians.map((t) => ({
    name: t.name,
    jobs: activeOrders.filter((o) => o.technicianId === t.id).length,
  }));
  const unassignedJobs = activeOrders.filter((o) => !o.technicianId);

  const alerts = data.railUnits.filter((u) => u.status !== 'ok');
  const lowBattery = data.railUnits.filter((u) => u.batteryPercent < LOW_BATTERY);
  const openFollowUps = data.followUps.filter((f) => f.status === 'open');
  const overdue = openFollowUps.filter((f) => new Date(f.dueAt).getTime() < now);
  const unowned = openFollowUps.filter((f) => !f.owner);

  const sections: ReportSection[] = [
    {
      title: 'Apex OTR',
      lines: [
        `${open.length} open incident(s), ${highOpen.length} high priority.`,
        `Status mix: ${byStatus('open')}% open, ${byStatus('dispatched')}% dispatched, ${byStatus('in-progress')}% in progress, ${byStatus('resolved')}% resolved.`,
        dispatched.length
          ? `Provider replies: ${accepted.length} accepted, ${declined.length} declined, ${pendingReply.length} waiting. Average ETA ${average(etas)} min.`
          : 'No incidents dispatched yet.',
        `${convertedRate}% of incidents converted to Shop work orders.`,
      ],
    },
    {
      title: 'Apex Shop',
      lines: [
        `${activeOrders.length} active work order(s), ${readyToInvoice.length} ready to invoice, ${awaitingApproval.length} estimate(s) awaiting approval.`,
        `${invoiced.length} invoice(s) issued, totalling $${invoicedTotal.toFixed(2)}.`,
        `Technician load: ${workload.map((w) => `${w.name} ${w.jobs}`).join(', ') || 'no technicians'}.`,
        `${lowStock.length} part(s) at or below reorder level.`,
      ],
    },
    {
      title: 'Apex Rail',
      lines: [
        `${alerts.length} of ${data.railUnits.length} unit(s) need attention.`,
        `Average fuel ${average(data.railUnits.map((u) => u.fuelPercent))}%, average battery ${average(
          data.railUnits.map((u) => u.batteryPercent),
        )}%.`,
        `${lowBattery.length} unit(s) under ${LOW_BATTERY}% battery.`,
      ],
    },
    {
      title: 'Follow-ups',
      lines: [
        `${openFollowUps.length} open follow-up(s), ${overdue.length} overdue, ${unowned.length} without an owner.`,
      ],
    },
  ];

  const actions: string[] = [];
  if (undispatchedHigh.length) {
    actions.push(`Dispatch ${list(undispatchedHigh.map((i) => i.id))} to a service provider.`);
  }
  if (pendingReply.length) {
    actions.push(`Chase provider replies on ${list(pendingReply.map((i) => i.id))}.`);
  }
  if (awaitingApproval.length) {
    actions.push(`Approve estimates for ${list(awaitingApproval.map((o) => o.id))}.`);
  }
  if (readyToInvoice.length) {
    actions.push(`Issue invoices for ${list(readyToInvoice.map((o) => o.id))}.`);
  }
  if (unassignedJobs.length) {
    actions.push(`Schedule a technician for ${list(unassignedJobs.map((o) => o.id))}.`);
  }
  if (lowStock.length) {
    actions.push(`Restock ${list(lowStock.map((p) => p.name))}.`);
  }
  if (overdue.length) {
    actions.push(`Close overdue follow-ups ${list(overdue.map((f) => f.id))}.`);
  }
  if (unowned.length) {
    actions.push(`Assign an owner to ${list(unowned.map((f) => f.id))}.`);
  }
  if (alerts.length) {
    actions.push(`Review rail alerts on ${list(alerts.map((u) => u.id))}.`);
  }
  if (lowBattery.length) {
    actions.push(`Schedule battery checks for ${list(lowBattery.map((u) => u.id))}.`);
  }
  if (actions.length === 0) actions.push('No actions needed right now.');

  return { sections, actions };
}
