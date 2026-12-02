import { useState } from 'react';
import type { FormEvent } from 'react';
import type { InventoryPart, WorkOrder } from '../../../local-database';

interface PartsPanelProps {
  order: WorkOrder;
  parts: InventoryPart[];
  onAdd: (partId: string, quantity: number) => Promise<void>;
  disabled: boolean;
}

// Step 3: parts fitted to the job. Adding a part takes it out of stock.
export default function PartsPanel({ order, parts, onAdd, disabled }: PartsPanelProps) {
  const [partId, setPartId] = useState(parts[0]?.id ?? '');
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');

  const used = order.partsUsed ?? [];
  const nameOf = (id: string) => parts.find((p) => p.id === id)?.name ?? id;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const amount = Number(quantity);
    if (!partId) {
      setError('Choose a part.');
      return;
    }
    if (!Number.isInteger(amount) || amount < 1) {
      setError('Quantity must be a whole number of at least 1.');
      return;
    }
    setError('');
    await onAdd(partId, amount);
  };

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-labelledby="step-parts">
      <h2 id="step-parts" className="text-lg text-ink">
        3 · Parts
      </h2>
      <ul className="mt-4 flex flex-col gap-2 text-sm">
        {used.length === 0 && <li className="text-muted">No parts added yet.</li>}
        {used.map((u) => (
          <li key={u.partId} className="flex justify-between">
            <span>{nameOf(u.partId)}</span>
            <span className="text-muted">× {u.quantity}</span>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
        <label className="flex flex-col gap-1 text-sm">
          Part from stock
          <select
            value={partId}
            disabled={disabled}
            onChange={(e) => setPartId(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          >
            {parts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.stock} in stock)
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Quantity
          <input
            type="number"
            min="1"
            value={quantity}
            disabled={disabled}
            onChange={(e) => setQuantity(e.target.value)}
            className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
          />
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
          Add part to job
        </button>
      </form>
    </section>
  );
}
