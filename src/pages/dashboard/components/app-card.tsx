import { Link } from 'react-router-dom';
import { Icon } from '../../../components';
import type { IconName } from '../../../components';

export type StatusTone = 'brand' | 'amber' | 'green' | 'grey';

const DOT_CLASSES: Record<StatusTone, string> = {
  brand: 'bg-brand',
  amber: 'bg-amber-400',
  green: 'bg-emerald-400',
  grey: 'bg-zinc-500',
};

interface AppCardProps {
  title: string;
  status: string;
  dot: StatusTone;
  icon: IconName;
  to: string;
  live: boolean;
}

// One application on the overview: icon, name, live status, and an Open button into the app.
export default function AppCard({ title, status, dot, icon, to, live }: AppCardProps) {
  return (
    <article className="relative flex flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 h-[3px] w-20 rounded-br ${live ? 'bg-brand' : 'bg-zinc-600'}`}
      />
      <div className="flex items-center gap-3">
        <Icon name={icon} className="h-10 w-10 shrink-0 text-ink" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <p className="mt-1 flex items-center gap-2 text-base text-muted">
            <span className={`inline-block h-2.5 w-2.5 rounded-full ${DOT_CLASSES[dot]}`} aria-hidden="true" />
            {status}
          </p>
        </div>
        <Icon name="chevron-right" className="h-5 w-5 shrink-0 text-muted" />
      </div>
      <Link
        to={to}
        aria-label={`Open ${title}`}
        className="flex items-center justify-between rounded-lg border border-line bg-white/[0.02] px-4 py-2 text-sm text-ink transition hover:border-brand/60"
      >
        Open
        <Icon name="chevron-right" className="h-4 w-4 text-muted" />
      </Link>
    </article>
  );
}
