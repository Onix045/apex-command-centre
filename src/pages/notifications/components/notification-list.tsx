import type { Notification } from '../../../local-database';
import { formatDateTime } from '../../../utils';

const audienceLabel = (n: Notification) => {
  if (n.audience === 'company') return 'Company-wide';
  if (n.audience === 'team') return `Team: ${n.team}`;
  return 'Direct';
};

interface NotificationListProps {
  items: Notification[];
  onRead: (id: string) => void;
  disabled: boolean;
}

// One row per notice: who sent it, who it reached, the message, and whether it is still unread.
export default function NotificationList({ items, onRead, disabled }: NotificationListProps) {
  if (items.length === 0) return <p className="text-sm text-muted">No notices in this view.</p>;

  return (
    <ul className="divide-y divide-line">
      {items.map((n) => (
        <li key={n.id} className="flex gap-4 py-4">
          <span
            aria-hidden="true"
            className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-zinc-600' : 'bg-brand'}`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="rounded border border-line px-2 py-0.5 font-medium text-ink">{n.senderRole}</span>
              <span>{n.sender}</span>
              <span>·</span>
              <span>{audienceLabel(n)}</span>
              <span>·</span>
              <span>{formatDateTime(n.createdAt)}</span>
            </div>
            <p className={`mt-1 text-sm ${n.read ? 'text-ink' : 'font-semibold text-ink'}`}>{n.title}</p>
            <p className="mt-1 text-sm text-muted">{n.body}</p>
          </div>
          {!n.read && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onRead(n.id)}
              className="h-fit shrink-0 rounded-md border border-line px-3 py-1 text-xs text-ink hover:border-brand/60 disabled:opacity-60"
            >
              Mark read
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
