import { Link } from 'react-router-dom';
import { ROUTES } from '../../../config';
import { Icon } from '../../../components';
import type { StatusTone } from './app-card';

export interface OpenUnitRow {
  key: string;
  unit: string;
  source: string;
  time: string;
  status: string;
  tone: StatusTone;
  to: string;
}

const DOT_CLASSES: Record<StatusTone, string> = {
  brand: 'bg-brand',
  amber: 'bg-amber-400',
  green: 'bg-emerald-400',
  grey: 'bg-zinc-500',
};

interface OpenUnitsTableProps {
  rows: OpenUnitRow[];
}

// Every unit that still has open work, across OTR and Rail. Scrolls sideways on phones rather than squeezing.
export default function OpenUnitsTable({ rows }: OpenUnitsTableProps) {
  return (
    <section className="rounded-xl border border-line bg-surface p-4" aria-labelledby="units-h">
      <div className="flex items-center justify-between gap-4">
        <h2 id="units-h" className="text-xl font-semibold text-ink">
          Open Units
        </h2>
        <Link to={ROUTES.otr} className="flex items-center gap-2 text-base text-ink hover:text-brand">
          View all open units
          <Icon name="arrow-right" className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left text-base">
          <thead className="text-muted">
            <tr className="border-b border-line">
              <th className="pb-2 font-normal">Unit</th>
              <th className="pb-2 font-normal">Source</th>
              <th className="pb-2 font-normal">Logged</th>
              <th className="pb-2 font-normal">Status</th>
              <th className="w-8 pb-2" aria-hidden="true" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="py-4 text-muted">
                  No units with open work.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={row.key} className="border-b border-line last:border-0">
                <td className="py-1.5 font-semibold text-ink">
                  <Link to={row.to} className="hover:text-brand">
                    {row.unit}
                  </Link>
                </td>
                <td className="py-1.5 text-ink">{row.source}</td>
                <td className="py-1.5 text-ink">{row.time}</td>
                <td className="py-1.5 text-ink">
                  <span className="flex items-center gap-2">
                    <span className={`inline-block h-2.5 w-2.5 rounded-full ${DOT_CLASSES[row.tone]}`} aria-hidden="true" />
                    {row.status}
                  </span>
                </td>
                <td className="py-1.5 text-right">
                  <Link to={row.to} aria-label={`Open ${row.unit}`} className="inline-block text-muted hover:text-brand">
                    <Icon name="chevron-right" className="h-5 w-5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
