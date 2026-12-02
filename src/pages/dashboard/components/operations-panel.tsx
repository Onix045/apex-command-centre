import { Link } from 'react-router-dom';
import { Icon } from '../../../components';
import type { IconName } from '../../../components';

export interface OperationRow {
  key: string;
  icon: IconName;
  title: string;
  detail: string;
  to: string;
}

interface OperationsPanelProps {
  rows: OperationRow[];
}

// Today's workload per app. Each row links to the page that holds the detail.
export default function OperationsPanel({ rows }: OperationsPanelProps) {
  return (
    <section className="flex flex-col rounded-xl border border-line bg-surface p-4" aria-labelledby="ops-h">
      <h2 id="ops-h" className="text-xl font-semibold text-ink">
        Today's Operations
      </h2>
      <ul className="mt-4 divide-y divide-line">
        {rows.map((row) => (
          <li key={row.key}>
            <Link to={row.to} className="flex items-center gap-4 py-2 transition hover:text-brand">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.04]">
                <Icon name={row.icon} className="h-4 w-4 text-ink" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold text-ink">{row.title}</p>
                <p className="truncate text-base text-muted">{row.detail}</p>
              </div>
              <Icon name="chevron-right" className="h-5 w-5 shrink-0 text-muted" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex items-center gap-4 border-t border-line pt-4">
        <Icon name="database" className="h-5 w-5 shrink-0 text-muted" />
        <div>
          <p className="text-base font-medium text-ink">Data status</p>
          <p className="text-sm text-muted">Sample data · No live connections</p>
        </div>
      </div>
    </section>
  );
}
