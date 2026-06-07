'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export interface CommandNavItem {
  label: string;
  href: string;
}

/**
 * Operator chrome navigation. Lives on the dark panel; mixed-case labels.
 * Active route reads in paper-on-panel; the rest sit quiet and muted.
 */
export function CommandNav({ items }: { items: readonly CommandNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Command" className="flex flex-wrap items-center gap-1">
      {items.map((item) => {
        const active =
          item.href === '/command'
            ? pathname === '/command'
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-card px-3 py-1.5 font-mono text-xs tracking-[0.04em] transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
              active
                ? 'bg-paper-on-panel/10 text-paper-on-panel'
                : 'text-paper-on-panel/55 hover:text-paper-on-panel hover:bg-paper-on-panel/5',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
