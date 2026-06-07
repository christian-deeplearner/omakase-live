import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/types';
import { Badge, PriceTag } from '@/components/ui';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.inventory <= 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      data-testid={TID.productCard}
      className="group block focus-visible:outline-none"
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-card border border-hairline bg-card">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        {product.isLimited && (
          <div className="absolute left-3 top-3">
            <Badge tone="neutral" className="bg-paper/90">
              {storeContent.pdp.limitedLabel}
            </Badge>
          </div>
        )}
        {soldOut && (
          <div className="absolute right-3 top-3">
            <Badge tone="warning" className="bg-paper/90">
              {storeContent.pdp.soldOut}
            </Badge>
          </div>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-sans text-base font-medium tracking-[-0.01em] text-ink transition-colors group-hover:text-accent">
          {product.name}
        </h3>
        <PriceTag cents={product.price} size="sm" className="shrink-0" />
      </div>
    </Link>
  );
}
