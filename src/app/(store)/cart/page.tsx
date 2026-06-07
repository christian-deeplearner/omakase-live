'use client';

import Link from 'next/link';
import { useCart } from '@/components/store/cart-context';
import { CartLine } from '@/components/store/CartLine';
import { Hairline, PriceTag, buttonClasses } from '@/components/ui';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';

export default function CartPage() {
  const { items, subtotal } = useCart();
  const { cart } = storeContent;
  const empty = items.length === 0;

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-sans text-3xl font-semibold tracking-[-0.02em] text-ink">
        {cart.title}
      </h1>

      {empty ? (
        <div className="mt-10">
          <p className="text-muted">{cart.empty}</p>
          <Link
            href="/collections"
            className={buttonClasses('ghost', 'md', 'mt-6')}
          >
            {cart.emptyCta}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 divide-y divide-hairline border-t border-hairline">
            {items.map((item) => (
              <CartLine key={item.slug} item={item} />
            ))}
          </div>

          <Hairline className="mt-2" />

          <div className="mt-6 flex items-baseline justify-between gap-4">
            <span className="font-mono text-xs tracking-[0.08em] text-muted">
              {cart.totalLabel}
            </span>
            <span data-testid={TID.cartTotal}>
              <PriceTag cents={subtotal} size="lg" />
            </span>
          </div>
          <p className="mt-2 text-right text-xs text-muted">{cart.note}</p>

          <div className="mt-8 flex justify-end">
            <Link href="/checkout" className={buttonClasses('primary', 'md')}>
              {cart.checkoutCta}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
