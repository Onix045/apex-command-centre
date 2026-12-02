import { useState } from 'react';
import { PageHeader, StatCard } from '../../components';
import { useAsync, useUser } from '../../hooks';
import type { Notification } from '../../local-database';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  sendNotification,
} from '../../utils/serverProvider';
import ComposeForm from './components/compose-form';
import NotificationList from './components/notification-list';

// 'all' shows everything, 'team' shows team broadcasts, and any other value is a sender's job title such as CTO or QA tester.
type Filter = string;

const ALL: Filter = 'all';
const TEAM: Filter = 'team';

// Roles are open-ended, so the tabs are built from the roles present in the notices. Leadership comes first.
const roleOrder = (role: string) => (role === 'CTO' ? 0 : 1);

const rolesIn = (notices: Notification[]) =>
  Array.from(new Set(notices.map((n) => n.senderRole))).sort(
    (a, b) => roleOrder(a) - roleOrder(b) || a.localeCompare(b),
  );

const matches = (n: Notification, filter: Filter) => {
  if (filter === ALL) return true;
  if (filter === TEAM) return n.audience === 'team';
  return n.senderRole === filter;
};

// Company and team notices: read what has been posted for you, and send notices to a team.
export default function NotificationsPage() {
  const { user } = useUser();
  const { data: notices, loading, error, reload } = useAsync(listNotifications);
  const [filter, setFilter] = useState<Filter>(ALL);
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState('');

  // Returns true when the action succeeded, so callers can confirm it.
  const run = async (action: () => Promise<unknown>): Promise<boolean> => {
    setBusy(true);
    setActionError('');
    try {
      await action();
      reload();
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'The action failed.');
      return false;
    } finally {
      setBusy(false);
    }
  };

  const all = notices ?? [];
  const unread = all.filter((n) => !n.read).length;
  const visible = all.filter((n) => matches(n, filter));
  const tabs: { value: Filter; label: string }[] = [
    { value: ALL, label: 'All' },
    ...rolesIn(all).map((role) => ({ value: role, label: role })),
    { value: TEAM, label: 'Team broadcasts' },
  ];

  return (
    <>
      <PageHeader title="Notifications" description="Company and team notices, and the notices you have sent." />

      <section className="mb-6 grid gap-4 sm:grid-cols-3" aria-label="Notification summary">
        <StatCard label="Unread" value={unread} />
        <StatCard label="Total" value={all.length} />
        <StatCard label="Team broadcasts" value={all.filter((n) => n.audience === 'team').length} />
      </section>

      {actionError && (
        <p role="alert" className="mb-4 rounded-md border border-brand/50 bg-brand/10 px-4 py-3 text-sm text-red-300">
          {actionError}
        </p>
      )}
      {sent && <p className="mb-4 text-sm text-emerald-300">{sent}</p>}

      <section className="mb-6 rounded-xl border border-line bg-surface p-5" aria-label="Notices">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter notices">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={filter === tab.value}
                onClick={() => setFilter(tab.value)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  filter === tab.value ? 'border-brand bg-brand/15 text-ink' : 'border-line text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={busy || unread === 0}
            onClick={() => run(() => markAllNotificationsRead())}
            className="rounded-md border border-line px-3 py-1.5 text-xs text-ink hover:border-brand/60 disabled:opacity-60"
          >
            Mark all read
          </button>
        </div>

        {loading && <p className="text-sm text-muted">Loading notices…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {notices && (
          <NotificationList
            items={visible}
            disabled={busy}
            onRead={(id) => run(() => markNotificationRead(id))}
          />
        )}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5" aria-label="Send a notice">
        <h2 className="mb-4 text-lg text-ink">Send a notice</h2>
        {user && (
          <ComposeForm
            disabled={busy}
            onSend={async (input) => {
              setSent('');
              const ok = await run(() => sendNotification(input));
              if (ok) setSent('Notice sent.');
              return ok;
            }}
          />
        )}
      </section>
    </>
  );
}
