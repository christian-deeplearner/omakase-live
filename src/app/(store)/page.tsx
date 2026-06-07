import Link from 'next/link';
import { dataLayer } from '@/lib/data-layer';
import { CollectionCard } from '@/components/store/CollectionCard';
import { Eyebrow, buttonClasses } from '@/components/ui';
import { storeContent } from '@/content/store';

export default async function HomePage() {
  const collections = await dataLayer.getCollections();
  const { hero, collectionsIndex, position } = storeContent;

  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-16 md:pt-28 md:pb-24">
        <Eyebrow>{hero.note}</Eyebrow>
        <h1 className="mt-6 max-w-3xl font-sans text-5xl font-semibold tracking-[-0.02em] text-ink md:text-6xl">
          {hero.headline}
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">{hero.sub}</p>
        <div className="mt-8">
          <Link href="/collections" className={buttonClasses('primary', 'md')}>
            {hero.cta}
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="flex items-baseline justify-between gap-6">
          <h2 className="font-sans text-2xl font-semibold tracking-[-0.02em] text-ink">
            {collectionsIndex.title}
          </h2>
          <Link
            href="/collections"
            className="shrink-0 text-sm text-accent underline underline-offset-4"
          >
            {collectionsIndex.eyebrow} &rarr;
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <CollectionCard key={c.id} collection={c} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-card bg-panel p-10 text-paper-on-panel md:p-16">
          <Eyebrow className="text-paper-on-panel/60">{position.eyebrow}</Eyebrow>
          <p className="mt-6 max-w-2xl font-serif text-2xl italic leading-snug md:text-3xl">
            {position.paragraphs[0]}
          </p>
          <Link
            href="/position"
            className="mt-8 inline-block text-sm text-paper-on-panel underline underline-offset-4"
          >
            {position.title} &rarr;
          </Link>
        </div>
      </section>
    </div>
  );
}
