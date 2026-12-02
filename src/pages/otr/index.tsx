import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, StatCard } from '../../components';
import { useAsync } from '../../hooks';
import { ROUTES, incidentPath } from '../../config';
import { listIncidents } from '../../utils/serverProvider';
import IncidentForm from './components/incident-form';
import IncidentTable from './components/incident-table';

export default function OtrPage() {
  const navigate = useNavigate();
  const { data: incidents, loading, error, reload } = useAsync(listIncidents);
  const [creating, setCreating] = useState(false);

  const count = (predicate: (status: string) => boolean) => incidents?.filter((i) => predicate(i.status)).length ?? 0;

  const handleCreated = (incidentId: string) => {
    setCreating(false);
    reload();
    navigate(incidentPath(incidentId));
  };

  return (
    <>
      <PageHeader
        title="Apex OTR"
        description="Roadside breakdown incidents, from driver call to repair."
        actions={
          !creating && (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white"
            >
              New incident
            </button>
          )
        }
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-3" aria-label="Incident summary">
        <StatCard label="Open" value={count((s) => s === 'open')} to={ROUTES.otr} />
        <StatCard label="Dispatched or in progress" value={count((s) => s === 'dispatched' || s === 'in-progress')} />
        <StatCard label="Resolved" value={count((s) => s === 'resolved')} />
      </section>

      {creating && (
        <section className="mb-6 rounded-xl border border-line bg-surface p-5" aria-label="Create incident">
          <h2 className="mb-4 text-lg text-ink">New breakdown incident</h2>
          <IncidentForm
            onCreated={(incident) => handleCreated(incident.id)}
            onCancel={() => setCreating(false)}
          />
        </section>
      )}

      <section className="rounded-xl border border-line bg-surface p-5" aria-label="Incident queue">
        <h2 className="mb-4 text-lg text-ink">Queue</h2>
        {loading && <p className="text-sm text-muted">Loading incidents…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {incidents && <IncidentTable incidents={incidents} />}
      </section>
    </>
  );
}
