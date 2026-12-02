import { useState } from 'react';
import type { FormEvent } from 'react';
import { TEAMS } from '../../../config';
import type { NewNotificationInput } from '../../../utils/serverProvider';

interface ComposeFormProps {
  onSend: (input: NewNotificationInput) => Promise<boolean>;
  disabled: boolean;
}

// Send a notice to one team. Team members see it, and so do you.
export default function ComposeForm({ onSend, disabled }: ComposeFormProps) {
  const [team, setTeam] = useState<string>(TEAMS[0]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError('Add a title and a message.');
      return;
    }
    setError('');
    const sent = await onSend({ audience: 'team', team, title, body });
    if (sent) {
      setTitle('');
      setBody('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm">
        Send to team
        <select
          value={team}
          disabled={disabled}
          onChange={(e) => setTeam(e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
        >
          {TEAMS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Title
        <input
          value={title}
          disabled={disabled}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Message
        <textarea
          rows={3}
          value={body}
          disabled={disabled}
          onChange={(e) => setBody(e.target.value)}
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
        className="self-start rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        Send notice
      </button>
    </form>
  );
}
