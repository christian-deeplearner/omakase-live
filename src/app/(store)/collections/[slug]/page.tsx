import { notFound } from 'next/navigation';
import { dataLayer } from '@/lib/data-layer';
import { ProductCard } from '@/components/store/ProductCard';
import { Eyebrow } from '@/components/ui';

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await dataLayer.getCollection(slug);
  if (!collection) notFound();

  const products = await dataLayer.getProducts({ collectionSlug: slug });

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-end justify-between gap-6">
        <div>
          <Eyebrow>{collection.character}</Eyebrow>
          <h1 className="mt-3 font-sans text-4xl font-semibold tracking-[-0.02em] text-ink md:text-5xl">
            {collection.name}
          </h1>
          <p className="mt-3 text-lg text-muted">{collection.tagline}</p>
        </div>
        <span
          aria-hidden
          className="font-serif text-6xl leading-none text-ink/80"
        >
          {collection.glyph}
        </span>
      </div>
      <p className="mt-6 max-w-2xl leading-relaxed text-ink/80">
        {collection.blurb}
      </p>
      <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
