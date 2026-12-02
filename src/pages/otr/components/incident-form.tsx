import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Incident } from '../../../local-database';
import { createIncident } from '../../../utils/serverProvider';
import type { NewIncidentInput } from '../../../utils/serverProvider';

const EMPTY_FORM: NewIncidentInput = {
  unitNumber: '',
  location: '',
  driverName: '',
  description: '',
  priority: 'medium',
};

interface IncidentFormProps {
  onCreated: (incident: Incident) => void;
  onCancel: () => void;
}

// Form for logging a roadside breakdown reported by a driver.
export default function IncidentForm({ onCreated, onCancel }: IncidentFormProps) {
  const [form, setForm] = useState<NewIncidentInput>(EMPTY_FORM);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field: keyof NewIncidentInput, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.unitNumber.trim() || !form.description.trim()) {
      setError('Unit number and a description are required.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      const incident = await createIncident({
        ...form,
        unitNumber: form.unitNumber.trim().toUpperCase(),
        description: form.description.trim(),
      });
      setForm(EMPTY_FORM);
      onCreated(incident);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the incident.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-md border border-line bg-surface px-3 py-2 text-sm';

  return (
    <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2" aria-label="New incident">
      <label className="flex flex-col gap-1 text-sm">
        Unit number
        <input className={inputClass} value={form.unitNumber} onChange={(e) => update('unitNumber', e.target.value)} placeholder="TR-204" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Driver
        <input className={inputClass} value={form.driverName} onChange={(e) => update('driverName', e.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Location
        <input className={inputClass} value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Hwy 2 near Red Deer" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Priority
        <select className={inputClass} value={form.priority} onChange={(e) => update('priority', e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm sm:col-span-2">
        Description
        <textarea
          className={inputClass}
          rows={3}
          value={form.description}
          onChange={(e) => update('description', e.target.value)}
          placeholder="What the driver reports"
        />
      </label>

      {error && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{error}</p>}

      <div className="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Create incident'}
        </button>
        <button type="button" onClick={onCancel} className="rounded-md px-4 py-2 text-sm font-medium text-ink hover:bg-white/5">
          Cancel
        </button>
      </div>
    </form>
  );
}
