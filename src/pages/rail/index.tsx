import { useState } from 'react';
import { PageHeader, StatCard } from '../../components';
import { useAsync, useUser } from '../../hooks';
import {
  assignFollowUp,
  completeFollowUp,
  createFollowUp,
  listFollowUps,
  listRailUnits,
  listUsers,
} from '../../utils/serverProvider';
import FollowUpPanel from './components/follow-up-panel';
import RailUnitTable from './components/rail-unit-table';

const loadRail = async () => {
  const [units, followUps, users] = await Promise.all([listRailUnits(), listFollowUps(), listUsers()]);
  return { units, followUps, users };
};

export default function RailPage() {
  const { user, can } = useUser();
  const { data, loading, error, reload } = useAsync(loadRail);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Runs one change, shows any problem, then refreshes the lists.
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

  const units = data?.units ?? [];
  const alerts = units.filter((u) => u.status !== 'ok').length;
  const lowBattery = units.filter((u) => u.batteryPercent < 40).length;
  const openFollowUps = (data?.followUps ?? []).filter((f) => f.status === 'open');
  const overdue = openFollowUps.filter((f) => new Date(f.dueAt).getTime() < Date.now()).length;

  return (
    <>
      <PageHeader
        title="Apex Rail"
        description="Reefer temperatures, fuel, battery and alerts. Rules raise follow-ups for units that need action. Sample data."
      />

      <section className="mb-6 grid gap-4 sm:grid-cols-4" aria-label="Rail summary">
        <StatCard label="Units monitored" value={units.length} />
        <StatCard label="Needing attention" value={alerts} />
        <StatCard label="Low battery" value={lowBattery} hint="Under 40%" />
        <StatCard label="Open follow-ups" value={openFollowUps.length} hint={overdue ? `${overdue} overdue` : undefined} />
      </section>

      {actionError && (
        <p role="alert" className="mb-4 rounded-md border border-brand/50 bg-brand/10 px-4 py-3 text-sm text-red-300">
          {actionError}
        </p>
      )}

      <section className="mb-6 rounded-xl border border-line bg-surface p-5" aria-label="Rail units">
        {loading && <p className="text-sm text-muted">Loading units…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {data && <RailUnitTable units={data.units} />}
      </section>

      {data && user && (
        <FollowUpPanel
          units={data.units}
          followUps={data.followUps}
          users={data.users}
          currentUserId={user.id}
          canAssign={can('followup.assign')}
          disabled={busy}
          onCreate={(input) => run(() => createFollowUp(input))}
          onAssign={(id, owner) => run(() => assignFollowUp(id, owner))}
          onComplete={(id) => run(() => completeFollowUp(id))}
        />
      )}
    </>
  );
}
