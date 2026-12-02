import { NavLink } from 'react-router-dom';
import { ROUTES } from '../config';
import { BrandMark, Icon } from '../components';
import { useUnreadCount } from '../hooks';
import type { IconName } from '../components';

interface NavItem {
  label: string;
  to: string;
  icon: IconName;
}

const MAIN_LINKS: NavItem[] = [
  { label: 'Overview', to: ROUTES.dashboard, icon: 'home' },
  { label: 'Apex Shop', to: ROUTES.shop, icon: 'wrench' },
  { label: 'Apex Rail', to: ROUTES.rail, icon: 'train' },
  { label: 'Apex OTR', to: ROUTES.otr, icon: 'truck' },
  { label: 'Apex AI', to: ROUTES.ai, icon: 'brain' },
];

// Desktop: full-height column with a red edge on the active item, as in the reference.
// Phones: five equal columns of icon and label above the content, with an underline on the active item.
const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex flex-col items-center gap-1 rounded-md border-b-2 px-1 py-2 text-center text-xs font-medium transition md:flex-row md:gap-4 md:whitespace-nowrap md:px-4 md:py-3 md:text-base md:border-b-0 md:border-l-[3px] ${
    isActive
      ? 'border-brand bg-white/[0.07] text-ink'
      : 'border-transparent text-ink/80 hover:bg-white/[0.04] hover:text-ink'
  }`;

export default function Sidebar() {
  const unread = useUnreadCount();

  return (
    <aside className="shrink-0 border-b border-line bg-canvas p-2 md:sticky md:top-0 md:flex md:h-screen md:w-[12.25rem] md:flex-col md:border-b-0 md:border-r md:px-3 md:py-8">
      <div className="hidden pb-12 pt-2 md:block">
        <BrandMark />
      </div>
      <nav aria-label="Main" className="grid grid-cols-5 gap-1 md:flex md:flex-col md:gap-1">
        {MAIN_LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.to === ROUTES.dashboard} className={linkClass}>
            <Icon name={link.icon} className="h-5 w-5 shrink-0" />
            {link.label}
          </NavLink>
        ))}
        <div className="hidden md:my-4 md:block md:border-t md:border-line" />
        {/* On phones the bell and avatar in the page header already link to notifications and profile. */}
        <NavLink to={ROUTES.notifications} className={(state) => `${linkClass(state)} hidden md:flex`}>
          <Icon name="bell" className="h-5 w-5 shrink-0" />
          Notifications
          {unread > 0 && (
            <span
              aria-label={`${unread} unread`}
              className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white"
            >
              {unread}
            </span>
          )}
        </NavLink>
        <NavLink to={ROUTES.profile} className={(state) => `${linkClass(state)} hidden md:flex`}>
          <Icon name="user" className="h-5 w-5 shrink-0" />
          Profile
        </NavLink>
      </nav>
      <div className="mt-auto hidden px-1 pt-8 md:block">
        <span className="mb-3 block h-0.5 w-8 bg-brand" aria-hidden="true" />
        <p className="text-xs leading-relaxed tracking-[0.3em] text-muted">
          KEEP EQUIPMENT
          <br />
          MOVING
        </p>
      </div>
    </aside>
  );
}
