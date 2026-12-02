import { useState } from 'react';
import type { FormEvent } from 'react';
import type { EstimateLine, WorkOrder } from '../../../local-database';
import { formatDateTime } from '../../../utils';

interface EstimatePanelProps {
  order: WorkOrder;
  canApprove: boolean;
  onSave: (lines: EstimateLine[], approved: boolean) => Promise<void>;
  disabled: boolean;
}

// Shows a line's value as text. Empty numbers count as zero while the user types.
const lineTotal = (line: { quantity: string; unitPrice: string }) =>
  (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);

// Step 1: the estimate as line items, with the customer's approval.
export default function EstimatePanel({ order, canApprove, onSave, disabled }: EstimatePanelProps) {
  const initial = order.estimate?.lines?.length
    ? order.estimate.lines
    : order.estimate
      ? [{ description: 'Labour (saved estimate)', quantity: 1, unitPrice: order.estimate.amount }]
      : [];

  const [rows, setRows] = useState(
    initial.map((l) => ({ description: l.description, quantity: String(l.quantity), unitPrice: String(l.unitPrice) })),
  );
  const [approved, setApproved] = useState(order.estimate?.approved ?? false);
  const [error, setError] = useState('');

  const update = (index: number, field: 'description' | 'quantity' | 'unitPrice', value: string) =>
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  const total = rows.reduce((sum, row) => sum + lineTotal(row), 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const lines: EstimateLine[] = rows.map((row) => ({
      description: row.description.trim(),
      quantity: Number(row.quantity),
      unitPrice: Number(row.unitPrice),
    }));
    if (lines.length === 0) {
      setError('Add at least one line.');
      return;
    }
    if (lines.some((l) => !l.description || !Number.isInteger(l.quantity) || l.quantity < 1 || Number.isNaN(l.unitPrice))) {
      setError('Every line needs a description, a whole-number quantity and a price.');
      return;
    }
    setError('');
    await onSave(lines, approved && canApprove);
  };

  const inputClass = 'rounded-md border border-line bg-surface px-2 py-1.5 text-sm';

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="step-estimate">
      <h2 id="step-estimate" className="text-lg text-ink">
        1 · Estimate
      </h2>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
        <div className="flex flex-col gap-2">
          {rows.length === 0 && <p className="text-sm text-muted">No lines yet.</p>}
          {rows.map((row, index) => (
            <div key={index} className="grid grid-cols-[1fr_4rem_6rem_auto] items-center gap-2">
              <input
                aria-label={`Line ${index + 1} description`}
                className={inputClass}
                value={row.description}
                disabled={disabled}
                onChange={(e) => update(index, 'description', e.target.value)}
              />
              <input
                aria-label={`Line ${index + 1} quantity`}
                type="number"
                min="1"
                className={inputClass}
                value={row.quantity}
                disabled={disabled}
                onChange={(e) => update(index, 'quantity', e.target.value)}
              />
              <input
                aria-label={`Line ${index + 1} unit price`}
                type="number"
                min="0"
                step="0.01"
                className={inputClass}
                value={row.unitPrice}
                disabled={disabled}
                onChange={(e) => update(index, 'unitPrice', e.target.value)}
              />
              <button
                type="button"
                disabled={disabled}
                onClick={() => setRows((prev) => prev.filter((_, i) => i !== index))}
                className="text-xs text-muted hover:text-brand"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={() => setRows((prev) => [...prev, { description: '', quantity: '1', unitPrice: '0' }])}
          className="self-start rounded-md border border-line px-3 py-1.5 text-xs text-ink hover:border-brand/60"
        >
          Add line
        </button>

        <div className="flex justify-between border-t border-line pt-3 text-sm font-medium">
          <span>Estimate total</span>
          <span>${total.toFixed(2)}</span>
        </div>

        <label className={`flex items-center gap-2 text-sm ${canApprove ? '' : 'text-muted'}`}>
          <input
            type="checkbox"
            checked={approved}
            disabled={disabled || !canApprove}
            onChange={(e) => setApproved(e.target.checked)}
          />
          Customer approved this estimate
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={disabled}
          className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          Save estimate
        </button>
        <p className="text-xs text-muted">
          {order.estimate
            ? `Saved ${order.estimate.approved ? 'and approved' : 'and waiting for approval'}.`
            : 'No estimate yet.'}
          {order.createdAt && ` Opened ${formatDateTime(order.createdAt)}.`}
        </p>
      </form>
    </section>
  );
}
