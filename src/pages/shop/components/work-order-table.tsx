import { Link } from 'react-router-dom';
import { StatusBadge } from '../../../components';
import { incidentPath, shopOrderPath } from '../../../config';
import type { WorkOrder, WorkOrderStatus } from '../../../local-database';
import { formatDateTime, humanize, workOrderStatusTone } from '../../../utils';

// Invoicing is not a status choice here: it goes through the invoice step on the order page.
const STATUS_OPTIONS: WorkOrderStatus[] = ['queued', 'in-progress', 'ready-to-invoice'];

interface WorkOrderTableProps {
  orders: WorkOrder[];
  onStatusChange: (id: string, status: WorkOrderStatus) => void;
}

export default function WorkOrderTable({ orders, onStatusChange }: WorkOrderTableProps) {
  if (orders.length === 0) return <p className="text-sm text-muted">No work orders yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Work order</th>
            <th className="px-3 py-2 font-medium">Unit</th>
            <th className="px-3 py-2 font-medium">Source</th>
            <th className="px-3 py-2 font-medium">Description</th>
            <th className="px-3 py-2 font-medium">Technician</th>
            <th className="px-3 py-2 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="px-3 py-3 font-medium text-ink">
                <Link to={shopOrderPath(order.id)} className="hover:text-brand">
                  {order.id}
                </Link>
              </td>
              <td className="px-3 py-3">{order.unitNumber}</td>
              <td className="px-3 py-3">
                {order.incidentId ? (
                  <Link to={incidentPath(order.incidentId)} className="text-brand hover:underline">
                    OTR {order.incidentId}
                  </Link>
                ) : (
                  order.source
                )}
              </td>
              <td className="px-3 py-3 text-muted">{order.description}</td>
              <td className="px-3 py-3">
                {order.technician}
                {order.scheduledAt && <p className="text-xs text-muted">{formatDateTime(order.scheduledAt)}</p>}
              </td>
              <td className="px-3 py-3">
                <div className="flex items-center gap-2">
                  <StatusBadge label={humanize(order.status)} tone={workOrderStatusTone[order.status]} />
                  {order.status !== 'invoiced' && (
                    <select
                      aria-label={`Status for ${order.id}`}
                      value={order.status}
                      onChange={(e) => onStatusChange(order.id, e.target.value as WorkOrderStatus)}
                      className="rounded-md border border-line bg-surface px-2 py-1 text-xs"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {humanize(status)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
