import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader, StatusBadge } from '../../components';
import { ROUTES, incidentPath } from '../../config';
import { useAsync, useUser } from '../../hooks';
import type { WorkOrderStatus } from '../../local-database';
import { humanize, workOrderStatusTone } from '../../utils';
import {
  addPartToWorkOrder,
  assignTechnician,
  getWorkOrder,
  issueInvoice,
  listParts,
  listTechnicians,
  setEstimate,
  updateWorkOrderStatus,
} from '../../utils/serverProvider';
import EstimatePanel from './components/estimate-panel';
import InvoicePanel from './components/invoice-panel';
import PartsPanel from './components/parts-panel';
import ProgressPanel from './components/progress-panel';
import SchedulePanel from './components/schedule-panel';

const loadOrder = async (orderId: string) => {
  const [order, parts, technicians] = await Promise.all([getWorkOrder(orderId), listParts(), listTechnicians()]);
  return { order, parts, technicians };
};

// One work order, worked through in five steps: estimate, schedule, parts, progress and invoice.
export default function ShopOrderPage() {
  const { orderId = '' } = useParams();
  const { can } = useUser();
  const { data, loading, error, reload } = useAsync(() => loadOrder(orderId), [orderId]);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);

  // Runs one step, shows any rule violation from the service layer, then refreshes the order.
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

  if (loading) return <p className="text-sm text-muted">Loading work order…</p>;
  if (error || !data) {
    return (
      <>
        <PageHeader title="Work order not found" />
        <Link to={ROUTES.shop} className="text-sm text-brand hover:underline">
          Back to Apex Shop
        </Link>
      </>
    );
  }

  const { order, parts, technicians } = data;

  return (
    <>
      <div className="mb-2">
        <Link to={ROUTES.shop} className="text-sm text-brand hover:underline">
          ← Back to Apex Shop
        </Link>
      </div>
      <PageHeader
        title={`${order.id} · ${order.unitNumber}`}
        description={order.description}
        actions={<StatusBadge label={humanize(order.status)} tone={workOrderStatusTone[order.status]} />}
      />

      <p className="mb-6 text-sm text-muted">
        Source: {order.source}
        {order.incidentId && (
          <>
            {' · '}
            <Link to={incidentPath(order.incidentId)} className="text-brand hover:underline">
              OTR {order.incidentId}
            </Link>
          </>
        )}
      </p>

      {actionError && (
        <p role="alert" className="mb-4 rounded-md border border-brand/50 bg-brand/10 px-4 py-3 text-sm text-red-300">
          {actionError}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <EstimatePanel
          order={order}
          canApprove={can('shop.estimate.approve')}
          disabled={busy}
          onSave={(lines, approved) => run(() => setEstimate(order.id, lines, approved))}
        />
        <SchedulePanel
          order={order}
          technicians={technicians}
          disabled={busy}
          onAssign={(technicianId, scheduledAt) => run(() => assignTechnician(order.id, technicianId, scheduledAt))}
        />
        <PartsPanel
          order={order}
          parts={parts}
          disabled={busy}
          onAdd={(partId, quantity) => run(() => addPartToWorkOrder(order.id, partId, quantity))}
        />
        <ProgressPanel
          order={order}
          disabled={busy}
          onChange={(status: WorkOrderStatus) => run(() => updateWorkOrderStatus(order.id, status))}
        />
        <InvoicePanel
          order={order}
          parts={parts}
          allowed={can('shop.invoice')}
          disabled={busy}
          onIssue={() => run(() => issueInvoice(order.id))}
        />
      </div>
    </>
  );
}
