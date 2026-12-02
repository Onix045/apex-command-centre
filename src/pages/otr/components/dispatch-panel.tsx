import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Incident, ServiceProvider } from '../../../local-database';
import { formatDateTime } from '../../../utils';

interface DispatchPanelProps {
  incident: Incident;
  providers: ServiceProvider[];
  onDispatch: (providerId: string) => Promise<void>;
  onRespond: (accepted: boolean, etaMinutes: number | null) => Promise<void>;
  disabled: boolean;
}

// Sends the breakdown to a roadside provider, then records the provider's reply: accept with an ETA, or decline.
export default function DispatchPanel({ incident, providers, onDispatch, onRespond, disabled }: DispatchPanelProps) {
  const [providerId, setProviderId] = useState(incident.providerId ?? providers[0]?.id ?? '');
  const [eta, setEta] = useState('');
  const [error, setError] = useState('');

  const dispatch = incident.dispatch;
  const current = providers.find((p) => p.id === dispatch?.providerId);
  const resolved = incident.status === 'resolved';
  const waiting = dispatch?.status === 'pending';

  const handleDispatch = async (e: FormEvent) => {
    e.preventDefault();
    if (!providerId) {
      setError('Choose a service provider.');
      return;
    }
    setError('');
    await onDispatch(providerId);
  };

  const handleAccept = async () => {
    const minutes = Number(eta);
    if (!Number.isInteger(minutes) || minutes < 1) {
      setError('Enter the ETA in whole minutes.');
      return;
    }
    setError('');
    await onRespond(true, minutes);
    setEta('');
  };

  const handleDecline = async () => {
    setError('');
    await onRespond(false, null);
  };

  const statusText = () => {
    if (!dispatch) return 'No service provider assigned yet.';
    if (dispatch.status === 'pending') return `Dispatched to ${current?.name ?? 'a provider'}, awaiting reply.`;
    if (dispatch.status === 'accepted') {
      return `${current?.name ?? 'Provider'} accepted, ETA ${dispatch.etaMinutes} min${
        dispatch.respondedAt ? ` (${formatDateTime(dispatch.respondedAt)})` : ''
      }.`;
    }
    return `${current?.name ?? 'Provider'} declined. Choose another provider.`;
  };

  return (
    <div className="border-t border-line pt-4">
      <p className="mb-3 text-sm text-muted">{statusText()}</p>

      {waiting && (
        <div className="mb-4 flex flex-col gap-2 rounded-md border border-line bg-canvas p-3">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Provider reply</p>
          <label className="flex flex-col gap-1 text-sm">
            ETA in minutes
            <input
              type="number"
              min="1"
              value={eta}
              disabled={disabled}
              onChange={(e) => setEta(e.target.value)}
              className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={handleAccept}
              className="flex-1 rounded-md bg-emerald-500/20 px-3 py-2 text-sm text-emerald-200 disabled:opacity-60"
            >
              Accepted
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={handleDecline}
              className="flex-1 rounded-md border border-line px-3 py-2 text-sm text-ink disabled:opacity-60"
            >
              Declined
            </button>
          </div>
        </div>
      )}

      {!resolved && (!dispatch || dispatch.status === 'declined' || dispatch.status === 'accepted') && (
        <form onSubmit={handleDispatch} className="flex flex-col gap-2">
          <select
            aria-label="Service provider"
            value={providerId}
            disabled={disabled}
            onChange={(e) => setProviderId(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          >
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · {p.region} · {p.services.join(', ')}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={disabled}
            className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {dispatch ? 'Dispatch again' : 'Dispatch provider'}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
