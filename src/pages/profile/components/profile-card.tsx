import type { User } from '../../../local-database';

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

// A "not set" value shows a dash, so an empty profile still reads clearly.
const valueOrDash = (value?: string) => value || '—';

const joinedText = (joinedAt?: string) =>
  joinedAt ? new Date(`${joinedAt}T00:00:00`).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' }) : '—';

interface ProfileCardProps {
  user: User;
}

// Read-only summary at the top of the profile: who you are, your role and where you work.
export default function ProfileCard({ user }: ProfileCardProps) {
  const rows: [string, string][] = [
    ['Email', user.email],
    ['Team', valueOrDash(user.team ?? undefined)],
    ['Department', valueOrDash(user.department)],
    ['Location', valueOrDash(user.location)],
    ['Time zone', valueOrDash(user.timezone)],
    ['Joined', joinedText(user.joinedAt)],
  ];

  return (
    <section className="rounded-xl border border-line bg-surface p-5" aria-label="Profile summary">
      <div className="flex flex-wrap items-center gap-5">
        <span
          aria-hidden="true"
          className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/10 text-2xl font-semibold text-ink"
        >
          {initialsOf(user.name)}
        </span>
        <div>
          <h2 className="text-2xl font-semibold text-ink">{user.name}</h2>
          <p className="text-base text-muted">
            {user.title} · {user.role}
          </p>
        </div>
      </div>
      <dl className="mt-6 grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-5">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs uppercase tracking-wide text-muted">{label}</dt>
            <dd className="mt-1 text-sm text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
