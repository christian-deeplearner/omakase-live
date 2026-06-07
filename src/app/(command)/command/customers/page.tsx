import type { Metadata } from 'next';
import { dataLayer } from '@/lib/data-layer';
import { Display, Eyebrow } from '@/components/ui';
import { CustomersTable } from '@/components/command/CustomersTable';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Customers · Command · Omakase',
};

/** The book. Segment, count and lifetime value, sorted by value by default. */
export default async function CustomersPage() {
  const customers = await dataLayer.getCustomers();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <Eyebrow>The book</Eyebrow>
        <Display as="h1" size="md">
          Customers
        </Display>
      </header>

      <CustomersTable customers={customers} />
    </div>
  );
}
