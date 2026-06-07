import Link from 'next/link';
import type { Collection } from '@/lib/types';
import { Card, Eyebrow } from '@/components/ui';
import { TID } from '@/../e2e/selectors';

export function CollectionCard({ collection }: { collection: Collection }) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      data-testid={TID.collectionCard}
      className="group block focus-visible:outline-none"
    >
      <Card className="h-full transition-colors group-hover:border-accent group-focus-visible:border-accent">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-serif text-4xl leading-none text-ink">
            {collection.glyph}
          </span>
          <Eyebrow className="text-muted">{collection.character}</Eyebrow>
        </div>
        <h3 className="mt-6 font-sans text-xl font-semibold tracking-[-0.02em] text-ink">
          {collection.name}
        </h3>
        <p className="mt-1 text-sm text-muted">{collection.tagline}</p>
        <p className="mt-4 text-sm leading-relaxed text-ink/80">
          {collection.blurb}
        </p>
      </Card>
    </Link>
  );
}
