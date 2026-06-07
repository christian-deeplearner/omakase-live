import { dataLayer } from '@/lib/data-layer';
import { CollectionCard } from '@/components/store/CollectionCard';
import { Eyebrow } from '@/components/ui';
import { storeContent } from '@/content/store';

export default async function CollectionsPage() {
  const collections = await dataLayer.getCollections();
  const { collectionsIndex } = storeContent;

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <Eyebrow>{collectionsIndex.eyebrow}</Eyebrow>
      <h1 className="mt-3 font-sans text-4xl font-semibold tracking-[-0.02em] text-ink md:text-5xl">
        {collectionsIndex.title}
      </h1>
      <p className="mt-4 max-w-xl text-lg text-muted">
        {collectionsIndex.description}
      </p>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {collections.map((c) => (
          <CollectionCard key={c.id} collection={c} />
        ))}
      </div>
    </div>
  );
}
