import type { Metadata } from 'next';
import { dataLayer } from '@/lib/data-layer';
import { Display, Eyebrow } from '@/components/ui';
import {
  ProductsTable,
  type ProductRow,
} from '@/components/command/ProductsTable';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Products · Command · Omakase',
};

/** The catalogue, by line. The page resolves each product's collection name
 *  from the seam and hands fully-shaped rows to the client table. */
export default async function ProductsPage() {
  const [products, collections] = await Promise.all([
    dataLayer.getProducts(),
    dataLayer.getCollections(),
  ]);

  const collectionName = new Map(collections.map((c) => [c.slug, c.name]));

  const rows: ProductRow[] = products.map((p) => ({
    ...p,
    collectionName: collectionName.get(p.collectionSlug) ?? p.collectionSlug,
  }));

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <Eyebrow>The catalogue</Eyebrow>
        <Display as="h1" size="md">
          Products
        </Display>
      </header>

      <ProductsTable products={rows} />
    </div>
  );
}
