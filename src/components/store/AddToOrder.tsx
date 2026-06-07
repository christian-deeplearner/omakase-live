'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';
import { useCart } from './cart-context';

export interface AddToOrderProps {
  slug: string;
  name: string;
  /** Integer cents — for cart display only. Never posted at checkout. */
  price: number;
  image: string;
  soldOut?: boolean;
}

export function AddToOrder({
  slug,
  name,
  price,
  image,
  soldOut = false,
}: AddToOrderProps) {
  const { add } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    add({ slug, name, price, image, qty: 1 });
    setAdded(true);
  }

  if (soldOut) {
    return (
      <Button variant="ghost" disabled data-testid={TID.addToCart}>
        {storeContent.pdp.soldOut}
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button onClick={handleAdd} data-testid={TID.addToCart}>
        {storeContent.pdp.addToCart}
      </Button>
      {added && (
        <button
          type="button"
          onClick={() => router.push('/cart')}
          className="text-sm text-accent underline underline-offset-4 hover:text-accent/80"
        >
          {storeContent.cart.title}
        </button>
      )}
    </div>
  );
}
