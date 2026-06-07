import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { commandContent } from '@/content/command';
import { Eyebrow, HonestyBadge } from '@/components/ui';
import { CommandNav, type CommandNavItem } from '@/components/command/CommandNav';
import { SignOutButton } from '@/components/command/SignOutButton';

/**
 * The full operator nav. Content carries the first four; Analytics and Agents
 * are surfaced here so the console exposes every floor view.
 */
const NAV: readonly CommandNavItem[] = [
  ...commandContent.nav,
  { label: 'Analytics', href: '/command/analytics' },
  { label: 'Agents', href: '/command/agents' },
];

export default async function CommandLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect('/login');

  const { brand } = commandContent;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-20 bg-panel text-paper-on-panel">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <Eyebrow className="tracking-[0.18em] text-paper-on-panel">
              {brand.name} · Operator
            </Eyebrow>
            <HonestyBadge />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <CommandNav items={NAV} />
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
