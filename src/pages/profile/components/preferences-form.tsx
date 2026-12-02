import { useState } from 'react';
import type { FormEvent } from 'react';
import type { User, UserPreferences } from '../../../local-database';

export const DEFAULT_PREFERENCES: UserPreferences = {
  companyNotices: true,
  teamNotices: true,
  directMessages: true,
  digest: 'instant',
};

interface PreferencesFormProps {
  user: User;
  onSave: (preferences: UserPreferences) => Promise<boolean>;
  disabled: boolean;
}

// Which notices reach this user, and how often they are delivered.
export default function PreferencesForm({ user, onSave, disabled }: PreferencesFormProps) {
  const [prefs, setPrefs] = useState<UserPreferences>(user.preferences ?? DEFAULT_PREFERENCES);

  const toggle = (key: 'companyNotices' | 'teamNotices' | 'directMessages') =>
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSave(prefs);
  };

  const options: { key: 'companyNotices' | 'teamNotices' | 'directMessages'; label: string; hint: string }[] = [
    { key: 'companyNotices', label: 'Company-wide notices', hint: 'From leadership and HR' },
    { key: 'teamNotices', label: 'My team', hint: 'Broadcasts from my team lead' },
    { key: 'directMessages', label: 'Direct messages', hint: 'Messages sent to me by name' },
  ];

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="prefs-h">
      <h2 id="prefs-h" className="text-lg text-ink">
        Notification preferences
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        {options.map((option) => (
          <label key={option.key} className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              className="mt-1"
              checked={prefs[option.key]}
              disabled={disabled}
              onChange={() => toggle(option.key)}
            />
            <span>
              <span className="block text-ink">{option.label}</span>
              <span className="block text-xs text-muted">{option.hint}</span>
            </span>
          </label>
        ))}
        <label className="flex flex-col gap-1 text-sm">
          Delivery
          <select
            value={prefs.digest}
            disabled={disabled}
            onChange={(e) => setPrefs((prev) => ({ ...prev, digest: e.target.value as UserPreferences['digest'] }))}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          >
            <option value="instant">As they arrive</option>
            <option value="daily">Daily summary</option>
          </select>
        </label>
        <div>
          <button
            type="submit"
            disabled={disabled}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            Save preferences
          </button>
        </div>
      </form>
    </section>
  );
}
