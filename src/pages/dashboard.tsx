import { ROUTES, incidentPath } from '../config';
import { useAsync, useUser } from '../hooks';
import { UserMenu } from '../components';
import { listIncidents, listRailUnits, listWorkOrders } from '../utils/serverProvider';
import { humanize } from '../utils';
import AppCard from './dashboard/components/app-card';
import type { StatusTone } from './dashboard/components/app-card';
import AttentionList from './dashboard/components/attention-list';
import type { AttentionItem } from './dashboard/components/attention-list';
import OperationsPanel from './dashboard/components/operations-panel';
import type { OperationRow } from './dashboard/components/operations-panel';
import OpenUnitsTable from './dashboard/components/open-units-table';
import type { OpenUnitRow } from './dashboard/components/open-units-table';

// Loads every app's data once so the overview stays consistent.
const loadOverview = async () => {
  const [incidents, workOrders, railUnits] = await Promise.all([
    listIncidents(),
    listWorkOrders(),
    listRailUnits(),
  ]);
  return { incidents, workOrders, railUnits };
};

const greetingForNow = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const INCIDENT_TONE: Record<string, StatusTone> = {
  open: 'brand',
  dispatched: 'amber',
  'in-progress': 'amber',
};

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });

export default function Dashboard() {
  const { user } = useUser();
  const { data, loading, error } = useAsync(loadOverview);

  if (loading) return <p className="text-sm text-muted">Loading overview…</p>;
  if (error || !data) return <p className="text-sm text-red-400">{error ?? 'Could not load the overview.'}</p>;

  const { incidents, workOrders, railUnits } = data;
  const openIncidents = incidents.filter((i) => i.status !== 'resolved');
  const dispatchedIncidents = incidents.filter((i) => i.status === 'dispatched');
  const unlinkedIncidents = openIncidents.filter((i) => !i.workOrderId);
  const activeWorkOrders = workOrders.filter((o) => o.status !== 'invoiced');
  const readyToInvoice = workOrders.filter((o) => o.status === 'ready-to-invoice');
  const railAlerts = railUnits.filter((u) => u.status !== 'ok');

  // Urgent items from every app. Each group appears only when it has something to act on.
  const attention: AttentionItem[] = [];
  if (readyToInvoice.length > 0) {
    attention.push({
      key: 'ready-to-invoice',
      icon: 'document',
      title: 'Review completed work',
      detail: `${readyToInvoice.length} work orders ready to invoice`,
      priority: 'medium',
      actionLabel: 'Open Shop',
      to: ROUTES.shop,
    });
  }
  if (unlinkedIncidents.length > 0) {
    attention.push({
      key: 'otr-referrals',
      icon: 'phone',
      title: 'Incoming unit request',
      detail: `${unlinkedIncidents.length} OTR referral${unlinkedIncidents.length > 1 ? 's' : ''} awaiting shop review`,
      priority: unlinkedIncidents.some((i) => i.priority === 'high') ? 'high' : 'medium',
      actionLabel: 'Review',
      to: incidentPath(unlinkedIncidents[0].id),
    });
  }
  railAlerts.forEach((u) => {
    attention.push({
      key: u.id,
      icon: 'train',
      title: 'Outstanding rail hold',
      detail: `${u.id} · ${u.note || u.location}`,
      priority: u.status === 'critical' ? 'high' : 'medium',
      actionLabel: 'Open Rail',
      to: ROUTES.rail,
    });
  });

  const operations: OperationRow[] = [
    {
      key: 'shop',
      icon: 'wrench',
      title: 'Shop workload',
      detail: `${activeWorkOrders.length} active · ${readyToInvoice.length} ready to invoice`,
      to: ROUTES.shop,
    },
    {
      key: 'otr',
      icon: 'truck',
      title: 'OTR queue',
      detail: `${openIncidents.length} open · ${dispatchedIncidents.length} dispatched`,
      to: ROUTES.otr,
    },
    {
      key: 'rail',
      icon: 'phone',
      title: 'Rail alerts',
      detail: `${railAlerts.length} units out of range`,
      to: ROUTES.rail,
    },
  ];

  const openUnits: OpenUnitRow[] = [
    ...openIncidents.map((i) => ({
      key: i.id,
      unit: i.unitNumber,
      source: 'Apex OTR',
      time: timeOf(i.createdAt),
      status: humanize(i.status),
      tone: INCIDENT_TONE[i.status] ?? ('grey' as const),
      to: incidentPath(i.id),
    })),
    ...railAlerts.map((u) => ({
      key: u.id,
      unit: u.id,
      source: 'Apex Rail',
      time: '—',
      status: humanize(u.status),
      tone: (u.status === 'critical' ? 'brand' : 'amber') as StatusTone,
      to: ROUTES.rail,
    })),
  ];

  const firstName = user?.name.split(' ')[0] ?? 'there';

  return (
    <div className="flex flex-col gap-3">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold leading-none tracking-tight text-ink md:text-5xl">Command Centre</h1>
          <p className="mt-1 text-base text-muted md:text-xl">
            {greetingForNow()}, {firstName}
          </p>
        </div>
        <UserMenu />
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Applications">
        <AppCard
          title="Apex Shop"
          status={`${activeWorkOrders.length} active jobs`}
          dot="green"
          icon="wrench"
          to={ROUTES.shop}
          live
        />
        <AppCard
          title="Apex Rail"
          status={`${railAlerts.length} need attention`}
          dot={railAlerts.length > 0 ? 'amber' : 'green'}
          icon="train"
          to={ROUTES.rail}
          live
        />
        <AppCard
          title="Apex OTR"
          status={`${openIncidents.length} open calls`}
          dot={openIncidents.length > 0 ? 'green' : 'grey'}
          icon="truck"
          to={ROUTES.otr}
          live
        />
        <AppCard title="Apex AI" status="Simulated assistant" dot="grey" icon="brain" to={ROUTES.ai} live={false} />
      </section>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AttentionList items={attention} />
        <OperationsPanel rows={operations} />
      </div>

      <OpenUnitsTable rows={openUnits} />
    </div>
  );
}
