import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, StatusBadge } from '../../components';
import { ROUTES, incidentPath, shopOrderPath } from '../../config';
import { useAsync } from '../../hooks';
import type { IncidentStatus } from '../../local-database';
import { formatDateTime, humanize, incidentStatusTone, priorityTone } from '../../utils';
import {
  addIncidentNote,
  convertIncidentToWorkOrder,
  dispatchIncident,
  getIncident,
  listProviders,
  recordProviderResponse,
  updateIncidentStatus,
} from '../../utils/serverProvider';
import DispatchPanel from './components/dispatch-panel';
import NoteForm from './components/note-form';

const STATUS_OPTIONS: IncidentStatus[] = ['open', 'dispatched', 'in-progress', 'resolved'];

const loadIncident = async (incidentId: string) => {
  const [incident, providers] = await Promise.all([getIncident(incidentId), listProviders()]);
  return { incident, providers };
};

// One breakdown: dispatch to a provider, log communication, track status, and hand off to Shop.
export default function IncidentDetailPage() {
  const { incidentId = '' } = useParams();
  const { data, loading, error, reload } = useAsync(() => loadIncident(incidentId), [incidentId]);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Runs a change, shows any rule violation from the service layer, then refreshes the incident.
  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    setActionError('');
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'The action failed.');
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="text-sm text-muted">Loading incident…</p>;
  if (error || !data) {
    return (
      <>
        <PageHeader title="Incident not found" />
        <Link to={ROUTES.otr} className="text-sm text-brand hover:underline">
          Back to the OTR queue
        </Link>
      </>
    );
  }

  const { incident, providers } = data;
  const linked = incident.workOrderId !== null;

  return (
    <>
      <div className="mb-2">
        <Link to={ROUTES.otr} className="text-sm text-brand hover:underline">
          ← Back to Apex OTR
        </Link>
      </div>
      <PageHeader
        title={`${incident.id} · ${incident.unitNumber}`}
        description={incident.description}
        actions={
          <>
            <StatusBadge label={humanize(incident.priority)} tone={priorityTone[incident.priority]} />
            <StatusBadge label={humanize(incident.status)} tone={incidentStatusTone[incident.status]} />
          </>
        }
      />

      {actionError && (
        <p role="alert" className="mb-4 rounded-md border border-brand/50 bg-brand/10 px-4 py-3 text-sm text-red-300">
          {actionError}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-line bg-surface p-5 lg:col-span-2" aria-label="Incident details">
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Driver</dt>
              <dd className="text-sm text-ink">{incident.driverName || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Location</dt>
              <dd className="text-sm text-ink">{incident.location || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Reported</dt>
              <dd className="text-sm text-ink">{formatDateTime(incident.createdAt)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted">Shop work order</dt>
              <dd className="text-sm text-ink">
                {linked ? (
                  <Link to={shopOrderPath(incident.workOrderId)} className="text-brand hover:underline">
                    {incident.workOrderId}
                  </Link>
                ) : (
                  'Not converted'
                )}
              </dd>
            </div>
          </dl>

          <h2 className="mb-3 mt-8 text-lg text-ink">Communication and activity</h2>
          <div className="mb-4">
            <NoteForm
              disabled={busy}
              recipients={[
                { label: `Driver: ${incident.driverName || 'not named'}`, value: incident.driverName },
                ...providers.map((p) => ({ label: `Provider: ${p.name}`, value: p.name })),
              ].filter((r) => r.value)}
              onAdd={(message, to) => run(() => addIncidentNote(incident.id, message, to))}
            />
          </div>
          <ol className="relative border-l border-line pl-5">
            {incident.updates.map((update, index) => (
              <li key={`${update.at}-${index}`} className="mb-4 last:mb-0">
                <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-brand" aria-hidden="true" />
                <p className="text-sm text-ink">{update.message}</p>
                <p className="text-xs text-muted">{formatDateTime(update.at)}</p>
              </li>
            ))}
          </ol>
        </section>

        <aside className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
          <label className="flex flex-col gap-1 text-sm">
            Status
            <select
              value={incident.status}
              disabled={busy}
              onChange={(e) => run(() => updateIncidentStatus(incident.id, e.target.value as IncidentStatus))}
              className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {humanize(status)}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="mb-2 text-sm font-medium text-ink">Service provider</p>
            <DispatchPanel
              incident={incident}
              providers={providers}
              disabled={busy}
              onDispatch={(providerId) => run(() => dispatchIncident(incident.id, providerId))}
              onRespond={(accepted, eta) => run(() => recordProviderResponse(incident.id, accepted, eta))}
            />
          </div>

          <div className="border-t border-line pt-4">
            <p className="mb-2 text-sm text-muted">Hand off to Apex Shop as a work order.</p>
            {linked ? (
              <Link
                to={shopOrderPath(incident.workOrderId)}
                className="block rounded-md bg-brand/15 px-4 py-2 text-center text-sm font-medium text-red-300 hover:bg-brand/25"
              >
                View {incident.workOrderId} in Apex Shop
              </Link>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => convertIncidentToWorkOrder(incident.id))}
                className="w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                Convert to Shop work order
              </button>
            )}
          </div>

          <p className="text-xs text-muted">
            Changes are saved in this browser only. Route: <code>{incidentPath(incident.id)}</code>
          </p>
        </aside>
      </div>
    </>
  );
}
