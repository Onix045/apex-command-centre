import { Link } from 'react-router-dom';
import { ROUTES } from '../config';
import { useUnreadCount, useUser } from '../hooks';
import Icon from './icons';

const initialsOf = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

// Signed-in user: a notifications bell with the unread count, avatar, name, role and sign-out.
export default function UserMenu() {
  const { user, signOut } = useUser();
  const unread = useUnreadCount();

  if (!user) return null;

  return (
    <div className="flex items-center gap-3 border-l border-line pl-4">
      <Link
        to={ROUTES.notifications}
        aria-label={`Notifications, ${unread} unread`}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-white/5 hover:text-ink"
      >
        <Icon name="bell" className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[0.65rem] font-semibold text-white">
            {unread}
          </span>
        )}
      </Link>
      <Link to={ROUTES.profile} className="flex items-center gap-3 hover:opacity-90">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-base font-semibold text-ink"
        >
          {initialsOf(user.name)}
        </span>
        <span className="hidden flex-col leading-tight sm:flex">
          <span className="text-base font-semibold text-ink">{user.name}</span>
          <span className="text-sm text-muted">
            {user.title} · {user.role}
          </span>
        </span>
      </Link>
      <button
        type="button"
        onClick={signOut}
        className="ml-1 rounded-md border border-line px-3 py-1.5 text-sm text-muted transition hover:border-brand/60 hover:text-ink"
      >
        Sign out
      </button>
    </div>
  );
}
