import { useState } from 'react';
import type { FormEvent } from 'react';

export interface NoteRecipient {
  label: string;
  // A driver or provider name. The empty value means an internal note for the team.
  value: string;
}

interface NoteFormProps {
  recipients: NoteRecipient[];
  onAdd: (message: string, to: string | null) => Promise<void>;
  disabled: boolean;
}

// Communication log entry, addressed to a named driver or provider, or kept internal.
export default function NoteForm({ recipients, onAdd, disabled }: NoteFormProps) {
  const [message, setMessage] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Write a note first.');
      return;
    }
    setError('');
    await onAdd(message, to || null);
    setMessage('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="grid gap-2 sm:grid-cols-[12rem_1fr]">
        <label className="flex flex-col gap-1 text-sm">
          To
          <select
            value={to}
            disabled={disabled}
            onChange={(e) => setTo(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          >
            <option value="">Internal (team only)</option>
            {recipients.map((r) => (
              <option key={r.label} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Note
          <input
            value={message}
            disabled={disabled}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Driver confirmed the tow is on the way"
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={disabled}
        className="self-start rounded-md border border-line px-4 py-2 text-sm text-ink hover:border-brand/60 disabled:opacity-60"
      >
        Add note
      </button>
    </form>
  );
}
