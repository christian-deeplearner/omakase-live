'use client';

import Image from 'next/image';
import Link from 'next/link';
import { PriceTag } from '@/components/ui';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';
import { useCart, type CartItem } from './cart-context';

export function CartLine({ item }: { item: CartItem }) {
  const { setQty, remove } = useCart();

  return (
    <div
      data-testid={TID.cartLineItem}
      className="flex items-start gap-4 py-6"
    >
      <Link
        href={`/products/${item.slug}`}
        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-card border border-hairline bg-card"
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="80px"
          className="object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-baseline justify-between gap-4">
          <Link
            href={`/products/${item.slug}`}
            className="font-sans text-base font-medium text-ink hover:text-accent"
          >
            {item.name}
          </Link>
          <PriceTag cents={item.price * item.qty} size="sm" className="shrink-0" />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-3">
            <span className="font-mono text-xs text-muted">
              {storeContent.cart.qtyLabel}
            </span>
            <div className="inline-flex items-center rounded-card border border-hairline">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty(item.slug, item.qty - 1)}
                className="px-3 py-1 text-ink transition-colors hover:text-accent"
              >
                &minus;
              </button>
              <span className="min-w-[2ch] px-1 text-center font-mono text-sm tabular-nums text-ink">
                {item.qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty(item.slug, item.qty + 1)}
                className="px-3 py-1 text-ink transition-colors hover:text-accent"
              >
                +
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => remove(item.slug)}
            className="text-sm text-muted underline underline-offset-4 transition-colors hover:text-critical"
          >
            {storeContent.cart.removeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
