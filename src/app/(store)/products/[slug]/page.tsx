import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dataLayer } from '@/lib/data-layer';
import { AddToOrder } from '@/components/store/AddToOrder';
import { Badge, Eyebrow, Hairline, PriceTag } from '@/components/ui';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await dataLayer.getProduct(slug);
  if (!product) notFound();

  const collection = await dataLayer.getCollection(product.collectionSlug);
  const { pdp } = storeContent;
  const soldOut = product.inventory <= 0;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="grid gap-12 md:grid-cols-2">
        <div className="relative aspect-[3/4] overflow-hidden rounded-card border border-hairline bg-card">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
            priority
          />
        </div>

        <div>
          {collection && (
            <Link href={`/collections/${collection.slug}`}>
              <Eyebrow>
                {collection.glyph} {collection.name}
              </Eyebrow>
            </Link>
          )}

          <h1
            data-testid={TID.pdpTitle}
            className="mt-4 font-sans text-3xl font-semibold tracking-[-0.02em] text-ink md:text-4xl"
          >
            {product.name}
          </h1>

          <div className="mt-4 flex items-center gap-4">
            <span data-testid={TID.pdpPrice}>
              <PriceTag cents={product.price} size="lg" />
            </span>
            {product.isLimited && <Badge tone="neutral">{pdp.limitedLabel}</Badge>}
            {soldOut && <Badge tone="warning">{pdp.soldOut}</Badge>}
          </div>

          <p className="mt-6 max-w-prose leading-relaxed text-ink">
            {product.description}
          </p>

          {product.isLimited &&
            product.dropNumber !== null &&
            product.editionSize !== null && (
              <p className="mt-4 font-mono text-xs tracking-[0.08em] text-muted">
                {pdp.dropLabel} {String(product.dropNumber).padStart(2, '0')} &middot;{' '}
                {pdp.editionLabel} of {product.editionSize}, numbered.
              </p>
            )}

          <div className="mt-8">
            <AddToOrder
              slug={product.slug}
              name={product.name}
              price={product.price}
              image={product.image}
              soldOut={soldOut}
            />
          </div>

          <Hairline className="my-8" />

          <div>
            <p className="font-mono text-xs tracking-[0.08em] text-muted">
              {pdp.materialsLabel}
            </p>
            <ul className="mt-2 flex flex-col gap-1 text-sm text-ink/80">
              {product.materials.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center gap-6 text-sm text-muted">
            <span>
              {pdp.ratingLabel} {product.rating.toFixed(1)}
            </span>
            <span>
              {product.reviewCount} {pdp.reviewsLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
