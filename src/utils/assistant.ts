// Simulated Apex AI. Rule-based answers from the sample data, with no model or network call.
// Replace answerQuestion with a real AI request later; the page only depends on this signature.
import type { FollowUp, Incident, RailUnit, WorkOrder } from '../local-database';

export interface OperationsSnapshot {
  incidents: Incident[];
  workOrders: WorkOrder[];
  railUnits: RailUnit[];
  followUps?: FollowUp[];
}

export const SUGGESTED_QUESTIONS = [
  'What incidents are open?',
  'Which rail units need attention?',
  'Which units have low battery?',
  'What follow-ups are overdue?',
  'What is ready to invoice?',
  'Give me a summary',
];

const LOW_BATTERY = 40;

export function answerQuestion(question: string, data: OperationsSnapshot): string {
  const q = question.toLowerCase();
  const open = data.incidents.filter((i) => i.status !== 'resolved');
  const followUps = data.followUps ?? [];
  const openFollowUps = followUps.filter((f) => f.status === 'open');

  if (q.includes('follow')) {
    const overdue = openFollowUps.filter((f) => new Date(f.dueAt).getTime() < Date.now());
    const unassigned = openFollowUps.filter((f) => !f.owner).length;
    if (openFollowUps.length === 0) return 'There are no open follow-ups.';
    const overdueText = overdue.length ? `Overdue: ${overdue.map((f) => f.id).join(', ')}.` : 'None are overdue.';
    return `${openFollowUps.length} open follow-up(s), ${unassigned} without an owner. ${overdueText}`;
  }

  if (q.includes('battery')) {
    const low = data.railUnits.filter((u) => u.batteryPercent < LOW_BATTERY);
    if (low.length === 0) return `No unit is under ${LOW_BATTERY}% battery.`;
    return `Under ${LOW_BATTERY}% battery: ${low.map((u) => `${u.id} at ${u.batteryPercent}%`).join(', ')}.`;
  }

  if (q.includes('incident') || q.includes('otr') || q.includes('breakdown')) {
    if (open.length === 0) return 'There are no open OTR incidents.';
    const high = open.filter((i) => i.priority === 'high').map((i) => i.id);
    const highText = high.length ? ` High priority: ${high.join(', ')}.` : ' None are high priority.';
    return `${open.length} OTR incident(s) are open.${highText}`;
  }

  if (q.includes('rail') || q.includes('reefer') || q.includes('temperature') || q.includes('alert')) {
    const alerts = data.railUnits.filter((u) => u.status !== 'ok');
    if (alerts.length === 0) return 'All rail units are within range.';
    return alerts.map((u) => `${u.id} (${u.location}): ${u.note || u.status}`).join('. ') + '.';
  }

  if (q.includes('invoice')) {
    const ready = data.workOrders.filter((o) => o.status === 'ready-to-invoice');
    const invoiced = data.workOrders.filter((o) => o.invoice);
    const total = invoiced.reduce((sum, o) => sum + (o.invoice?.amount ?? 0), 0);
    const readyText = ready.length ? `Ready to invoice: ${ready.map((o) => o.id).join(', ')}.` : 'Nothing is ready to invoice.';
    return `${readyText} ${invoiced.length} invoice(s) issued, totalling $${total.toFixed(2)}.`;
  }

  if (q.includes('shop') || q.includes('work order')) {
    const ready = data.workOrders.filter((o) => o.status === 'ready-to-invoice');
    const active = data.workOrders.filter((o) => o.status !== 'invoiced').length;
    const readyText = ready.length ? `Ready to invoice: ${ready.map((o) => o.id).join(', ')}.` : 'Nothing is ready to invoice.';
    return `${active} active work order(s). ${readyText}`;
  }

  // Default: a short summary across all four apps.
  const alerts = data.railUnits.filter((u) => u.status !== 'ok').length;
  const active = data.workOrders.filter((o) => o.status !== 'invoiced').length;
  return `Overview: ${open.length} open OTR incident(s), ${active} active Shop work order(s), ${alerts} rail unit(s) needing attention, ${openFollowUps.length} open follow-up(s).`;
}
