'use client';

import Link from 'next/link';
import { Badge } from '@/components/ui';
import { cn } from '@/lib/utils';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';
import { useCart } from './cart-context';

const navLinks = [
  { label: 'Collections', href: '/collections' },
  { label: 'On the house', href: '/position' },
];

export function StoreHeader() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="font-sans text-lg font-semibold tracking-[-0.02em] text-ink"
        >
          {storeContent.brand.name}
        </Link>

        <nav className="flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hidden text-sm text-muted transition-colors hover:text-ink sm:inline"
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/cart"
            className="group inline-flex items-center gap-2 text-sm text-ink"
          >
            <span className="transition-colors group-hover:text-accent">
              Cart
            </span>
            <Badge
              tone="neutral"
              data-testid={TID.cartCount}
              className={cn(
                'min-w-[1.75rem] justify-center tabular-nums',
                count > 0 && 'border-accent text-accent',
              )}
            >
              {count}
            </Badge>
          </Link>
        </nav>
      </div>
    </header>
  );
}
