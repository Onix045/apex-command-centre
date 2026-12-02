import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Technician, WorkOrder } from '../../../local-database';
import { formatDateTime } from '../../../utils';

interface SchedulePanelProps {
  order: WorkOrder;
  technicians: Technician[];
  onAssign: (technicianId: string, scheduledAt: string | null) => Promise<void>;
  disabled: boolean;
}

// Converts a stored ISO time into the value a datetime-local input expects, in local time.
const toInputValue = (iso?: string | null) => {
  if (!iso) return '';
  const local = new Date(new Date(iso).getTime() - new Date(iso).getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

// Step 2: pick the technician and the time slot. A technician must be assigned before work can start.
export default function SchedulePanel({ order, technicians, onAssign, disabled }: SchedulePanelProps) {
  const [technicianId, setTechnicianId] = useState(order.technicianId ?? '');
  const [slot, setSlot] = useState(toInputValue(order.scheduledAt));
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!technicianId) {
      setError('Choose a technician.');
      return;
    }
    setError('');
    await onAssign(technicianId, slot ? new Date(slot).toISOString() : null);
  };

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="step-schedule">
      <h2 id="step-schedule" className="text-lg text-ink">
        2 · Schedule
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          Technician
          <select
            value={technicianId}
            disabled={disabled}
            onChange={(e) => setTechnicianId(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          >
            <option value="">Choose a technician</option>
            {technicians.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} · {t.skill}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Start time
          <input
            type="datetime-local"
            value={slot}
            disabled={disabled}
            onChange={(e) => setSlot(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={disabled}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Assign and schedule
        </button>
        <p className="text-xs text-muted">
          {order.technicianId ? `Assigned to ${order.technician}` : 'Not assigned yet.'}
          {order.scheduledAt && ` · ${formatDateTime(order.scheduledAt)}`}
        </p>
      </form>
    </section>
  );
}
