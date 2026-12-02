import { Link } from 'react-router-dom';
import { Icon } from '../../../components';
import type { IconName } from '../../../components';

export type AttentionPriority = 'high' | 'medium';

export interface AttentionItem {
  key: string;
  icon: IconName;
  title: string;
  detail: string;
  priority: AttentionPriority;
  actionLabel: string;
  to: string;
}

// Outlined labels, as in the reference: red for high, amber for medium.
const PRIORITY_CLASSES: Record<AttentionPriority, string> = {
  high: 'border-brand text-red-400',
  medium: 'border-amber-400 text-amber-300',
};

const PRIORITY_LABEL: Record<AttentionPriority, string> = {
  high: 'High',
  medium: 'Medium',
};

interface AttentionListProps {
  items: AttentionItem[];
}

// Every urgent item from every app, each with a button that opens the right page.
export default function AttentionList({ items }: AttentionListProps) {
  return (
    <section className="flex flex-col rounded-xl border border-line bg-surface p-4" aria-labelledby="attention-h">
      <h2 id="attention-h" className="text-xl font-semibold text-ink">
        Needs Your Attention
      </h2>
      {items.length === 0 ? (
        <p className="mt-5 text-base text-muted">Nothing needs attention right now.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line">
          {items.map((item) => (
            <li key={item.key} className="flex flex-wrap items-center gap-3 py-3 sm:flex-nowrap sm:gap-4 sm:py-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/[0.04]">
                <Icon name={item.icon} className="h-4 w-4 text-ink" />
              </span>
              <div className="min-w-[10rem] flex-1">
                <p className="truncate text-base font-semibold text-ink">{item.title}</p>
                <p className="truncate text-sm text-muted">{item.detail}</p>
              </div>
              <span
                className={`hidden rounded-md border px-3 py-1 text-sm font-semibold uppercase tracking-wide sm:inline-block ${PRIORITY_CLASSES[item.priority]}`}
              >
                {PRIORITY_LABEL[item.priority]}
              </span>
              <Link
                to={item.to}
                className="flex w-full shrink-0 items-center sm:w-48 justify-between gap-3 rounded-lg border border-line bg-white/[0.02] px-4 py-1.5 text-sm text-ink transition hover:border-brand/60"
              >
                {item.actionLabel}
                <Icon name="chevron-right" className="h-4 w-4 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
