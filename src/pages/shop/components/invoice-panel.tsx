import type { InventoryPart, WorkOrder } from '../../../local-database';
import { formatDateTime } from '../../../utils';

interface InvoicePanelProps {
  order: WorkOrder;
  parts: InventoryPart[];
  allowed: boolean;
  onIssue: () => Promise<void>;
  disabled: boolean;
}

// Step 5: the invoice. Labour plus parts at their unit prices, issued once the job is ready to invoice.
export default function InvoicePanel({ order, parts, allowed, onIssue, disabled }: InvoicePanelProps) {
  const labour = order.estimate?.amount ?? 0;
  const partsTotal = (order.partsUsed ?? []).reduce((sum, used) => {
    const part = parts.find((p) => p.id === used.partId);
    return sum + (part ? part.unitPrice * used.quantity : 0);
  }, 0);
  const total = labour + partsTotal;
  const ready = order.status === 'ready-to-invoice' && order.estimate?.approved === true;
  const canIssue = allowed && ready;

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="step-invoice">
      <h2 id="step-invoice" className="text-lg text-ink">
        5 · Invoice
      </h2>
      <dl className="mt-4 flex flex-col gap-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Labour</dt>
          <dd>${labour.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Parts</dt>
          <dd>${partsTotal.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 font-medium">
          <dt>Total</dt>
          <dd>${total.toFixed(2)}</dd>
        </div>
      </dl>

      {order.invoice ? (
        <p className="mt-4 text-sm text-muted">
          Invoice {order.invoice.number} issued {formatDateTime(order.invoice.issuedAt)} for $
          {order.invoice.amount.toFixed(2)}.
        </p>
      ) : (
        <>
          <button
            type="button"
            onClick={onIssue}
            disabled={disabled || !canIssue}
            className="mt-4 w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            Issue invoice
          </button>
          {!canIssue && (
            <p className="mt-2 text-xs text-muted">
              Approve the estimate and mark the job ready to invoice to issue the invoice.
            </p>
          )}
        </>
      )}
    </section>
  );
}
