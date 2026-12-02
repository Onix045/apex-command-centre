import type { ReactNode } from 'react';
import Sidebar from './sidebar';
import { CommandPalette } from '../components';

// Shell shared by every page: a sidebar beside the content on desktop, stacked above it on phones.
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="min-w-0 flex-1 p-4 md:p-4">{children}</main>
      <CommandPalette />
    </div>
  );
}
