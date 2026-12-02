import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { StatusBadge } from '../../../components';
import type { FollowUp, RailUnit, User } from '../../../local-database';
import { formatDateTime } from '../../../utils';
import type { NewFollowUpInput } from '../../../utils/serverProvider';

interface FollowUpPanelProps {
  units: RailUnit[];
  followUps: FollowUp[];
  users: User[];
  currentUserId: string;
  canAssign: boolean;
  onCreate: (input: NewFollowUpInput) => Promise<void>;
  onAssign: (id: string, owner: string | null) => Promise<void>;
  onComplete: (id: string) => Promise<void>;
  disabled: boolean;
}

// Hours from now, as an ISO time, used for the default due date.
const inHours = (hours: number) => new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();

// Operational follow-up: a task against a unit, with an owner and a due date. Rules raise some automatically.
export default function FollowUpPanel({
  units,
  followUps,
  users,
  currentUserId,
  canAssign,
  onCreate,
  onAssign,
  onComplete,
  disabled,
}: FollowUpPanelProps) {
  const [refId, setRefId] = useState(units[0]?.id ?? '');
  const [note, setNote] = useState('');
  const [dueDate, setDueDate] = useState(() => inHours(72).slice(0, 10));
  // The current time is read after the first render, so rendering itself stays pure.
  const [now, setNow] = useState(() => Date.now());
  // Refresh once a minute so "Overdue" flags appear without a page reload.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const [error, setError] = useState('');

  const nameOf = (id: string | null) => {
    if (!id) return 'Unassigned';
    return users.find((u) => u.id === id)?.name ?? 'Unknown user';
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!refId) {
      setError('Choose a unit.');
      return;
    }
    if (!note.trim()) {
      setError('Describe the follow-up first.');
      return;
    }
    setError('');
    // The due date is the end of that day, so "2026-12-05" means 5 Dec at 23:59 local time.
    const due = new Date(`${dueDate}T23:59:00`).toISOString();
    await onCreate({ source: 'rail', refId, note, owner: currentUserId, dueAt: due });
    setNote('');
  };

  const open = followUps.filter((f) => f.status === 'open');
  const done = followUps.filter((f) => f.status === 'done');

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="follow-up-h">
      <h2 id="follow-up-h" className="text-lg text-ink">
        Operational follow-up
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-3 md:grid-cols-[12rem_1fr_9rem_auto] md:items-end">
        <label className="flex flex-col gap-1 text-sm">
          Unit
          <select
            value={refId}
            disabled={disabled}
            onChange={(e) => setRefId(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.id} · {u.location}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Follow-up
          <input
            value={note}
            disabled={disabled}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Book technician visit for cooling fault"
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Due
          <input
            type="date"
            value={dueDate}
            disabled={disabled}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
        </label>
        <button
          type="submit"
          disabled={disabled}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Add follow-up
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <h3 className="mb-2 mt-6 text-sm font-medium text-ink">Open ({open.length})</h3>
      {open.length === 0 && <p className="text-sm text-muted">No open follow-ups.</p>}
      <ul className="divide-y divide-line">
        {open.map((f) => {
          const overdue = new Date(f.dueAt).getTime() < now;
          return (
            <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium text-ink">
                    {f.refId} · {f.note}
                  </p>
                  {f.auto && <StatusBadge label="Auto" tone="info" />}
                  {overdue && <StatusBadge label="Overdue" tone="danger" />}
                </div>
                <p className="text-xs text-muted">
                  {f.id} · Owner: {nameOf(f.owner)} · Due {formatDateTime(f.dueAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {canAssign && (
                  <select
                    aria-label={`Owner for ${f.id}`}
                    value={f.owner ?? ''}
                    disabled={disabled}
                    onChange={(e) => onAssign(f.id, e.target.value || null)}
                    className="rounded-md border border-line bg-surface px-2 py-1 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onComplete(f.id)}
                  className="rounded-md border border-line px-3 py-1 text-xs text-ink hover:border-brand/60 disabled:opacity-60"
                >
                  Mark done
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {done.length > 0 && (
        <>
          <h3 className="mb-2 mt-6 text-sm font-medium text-muted">Done ({done.length})</h3>
          <ul className="divide-y divide-line">
            {done.map((f) => (
              <li key={f.id} className="flex items-center gap-3 py-2 text-sm text-muted">
                <StatusBadge label="Done" tone="success" />
                {f.refId} · {f.note}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
