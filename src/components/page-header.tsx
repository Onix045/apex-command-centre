import type { ReactNode } from 'react';
import UserMenu from './user-menu';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

// Title, short description and optional actions at the top of every app page. The user switcher sits on the right.
export default function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-ink md:text-4xl">{title}</h1>
        {description && <p className="mt-1 text-base text-muted">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-4">
        {actions && <div className="flex items-center gap-2">{actions}</div>}
        <UserMenu />
      </div>
    </div>
  );
}
