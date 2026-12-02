import { StatusBadge } from '../../../components';
import type { InventoryPart } from '../../../local-database';

interface InventoryTableProps {
  parts: InventoryPart[];
  onRestock: (partId: string) => void;
}

// Parts stock. Anything at or below its reorder level is flagged, and Restock adds five units.
export default function InventoryTable({ parts, onRestock }: InventoryTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-3 py-2 font-medium">Part</th>
            <th className="px-3 py-2 font-medium">SKU</th>
            <th className="px-3 py-2 font-medium">Unit price</th>
            <th className="px-3 py-2 font-medium">In stock</th>
            <th className="px-3 py-2 font-medium">Stock</th>
            <th className="px-3 py-2 font-medium" aria-label="Actions" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {parts.map((part) => {
            const low = part.stock <= part.reorderLevel;
            return (
              <tr key={part.id}>
                <td className="px-3 py-3 font-medium text-ink">{part.name}</td>
                <td className="px-3 py-3 text-muted">{part.sku}</td>
                <td className="px-3 py-3">${part.unitPrice.toFixed(2)}</td>
                <td className="px-3 py-3">{part.stock}</td>
                <td className="px-3 py-3">
                  <StatusBadge label={low ? 'Reorder' : 'OK'} tone={low ? 'warning' : 'success'} />
                </td>
                <td className="px-3 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onRestock(part.id)}
                    className="rounded-md border border-line px-3 py-1 text-xs text-ink hover:border-brand/60"
                  >
                    Restock +5
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
