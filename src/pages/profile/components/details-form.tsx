import { useState } from 'react';
import type { FormEvent } from 'react';
import type { User } from '../../../local-database';

const TIME_ZONES = [
  'America/Edmonton',
  'America/Winnipeg',
  'America/Toronto',
  'America/Vancouver',
  'America/Halifax',
  'UTC',
];

interface DetailsFormProps {
  user: User;
  onSave: (patch: Partial<User>) => Promise<boolean>;
  disabled: boolean;
}

// Editable details. Saving returns true when the profile was updated, so the form can confirm it.
export default function DetailsForm({ user, onSave, disabled }: DetailsFormProps) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [department, setDepartment] = useState(user.department ?? '');
  const [location, setLocation] = useState(user.location ?? '');
  const [timezone, setTimezone] = useState(user.timezone ?? 'America/Edmonton');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter your name.');
      return;
    }
    setError('');
    await onSave({
      name: name.trim(),
      phone: phone.trim(),
      department: department.trim(),
      location: location.trim(),
      timezone,
    });
  };

  const inputClass = 'rounded-md border border-line bg-surface px-3 py-2 text-sm';

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="details-h">
      <h2 id="details-h" className="text-lg text-ink">
        Personal details
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          Full name
          <input className={inputClass} value={name} disabled={disabled} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Phone
          <input className={inputClass} value={phone} disabled={disabled} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Department
          <input
            className={inputClass}
            value={department}
            disabled={disabled}
            onChange={(e) => setDepartment(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Location
          <input
            className={inputClass}
            value={location}
            disabled={disabled}
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:col-span-2">
          Time zone
          <select
            className={inputClass}
            value={timezone}
            disabled={disabled}
            onChange={(e) => setTimezone(e.target.value)}
          >
            {TIME_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-400 sm:col-span-2">
            {error}
          </p>
        )}
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={disabled}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            Save details
          </button>
        </div>
      </form>
    </section>
  );
}
