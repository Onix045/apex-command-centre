import type { ReactNode } from 'react';
import BrandMark from './brand-mark';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

// Centred card shared by the sign-in and sign-up pages, in the same dark style as the dashboard.
export default function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <section className="w-full max-w-md rounded-xl border border-line bg-surface p-8">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <h1 className="mt-8 text-center text-4xl font-bold text-ink">{title}</h1>
        <p className="mt-2 text-center text-base text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-6 text-center text-base text-muted">{footer}</p>
        <p className="mt-8 border-t border-line pt-4 text-center text-xs text-muted">
          Simulated sign-in. Accounts are stored in this browser only.
        </p>
      </section>
    </div>
  );
}
