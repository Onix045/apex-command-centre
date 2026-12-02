import { useState } from 'react';
import { PageHeader, StatCard } from '../../components';
import { useAsync, useUser } from '../../hooks';
import type { WorkOrderStatus } from '../../local-database';
import { listParts, listWorkOrders, restockPart, updateWorkOrderStatus } from '../../utils/serverProvider';
import InventoryTable from './components/inventory-table';
import WorkOrderTable from './components/work-order-table';

const loadShop = async () => {
  const [orders, parts] = await Promise.all([listWorkOrders(), listParts()]);
  return { orders, parts };
};

export default function ShopPage() {
  const { data, loading, error, reload } = useAsync(loadShop);
  const { user } = useUser();
  // Technicians see their own jobs first; the toggle shows the whole shop.
  const [mineOnly, setMineOnly] = useState(false);
  const [actionError, setActionError] = useState('');

  // Runs a change, shows any rule violation (such as "assign a technician first"), then refreshes the lists.
  const run = async (action: () => Promise<unknown>) => {
    setActionError('');
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'The action failed.');
    }
  };

  const orders = data?.orders ?? [];
  const count = (status: WorkOrderStatus) => orders.filter((o) => o.status === status).length;

  return (
    <>
      <PageHeader title="Apex Shop" description="Work orders, estimates, scheduling, parts and invoicing for the Calgary shop." />

      <section className="mb-6 grid gap-4 sm:grid-cols-3" aria-label="Work order summary">
        <StatCard label="Queued" value={count('queued')} />
        <StatCard label="In progress" value={count('in-progress')} />
        <StatCard label="Ready to invoice" value={count('ready-to-invoice')} />
      </section>

      {actionError && (
        <p role="alert" className="mb-4 rounded-md border border-brand/50 bg-brand/10 px-4 py-3 text-sm text-red-300">
          {actionError}
        </p>
      )}

      <section className="mb-6 rounded-xl border border-line bg-surface p-5" aria-label="Work orders">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg text-ink">Work orders</h2>
          {user && (
            <div className="flex gap-2" role="group" aria-label="Show jobs">
              {[
                { value: false, label: 'All jobs' },
                { value: true, label: 'My jobs' },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={mineOnly === option.value}
                  onClick={() => setMineOnly(option.value)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium ${
                    mineOnly === option.value ? 'border-brand bg-brand/15 text-ink' : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {mineOnly && !user?.technicianId && (
          <p className="mb-3 text-sm text-muted">
            Your account is not linked to a technician, so no jobs are assigned to you here. Choose All jobs to see the shop.
          </p>
        )}
        {loading && <p className="text-sm text-muted">Loading work orders…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {data && (
          <WorkOrderTable
            orders={mineOnly ? orders.filter((o) => !!user?.technicianId && o.technicianId === user.technicianId) : orders}
            onStatusChange={(id, status) => run(() => updateWorkOrderStatus(id, status))}
          />
        )}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5" aria-label="Parts inventory">
        <h2 className="mb-4 text-lg text-ink">Parts inventory</h2>
        {data && (
          <InventoryTable parts={data.parts} onRestock={(id) => run(() => restockPart(id, 5))} />
        )}
      </section>
    </>
  );
}
