import type { Metadata } from 'next';
import { dataLayer } from '@/lib/data-layer';
import { Display, Eyebrow } from '@/components/ui';
import { OrdersTable } from '@/components/command/OrdersTable';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Orders · Command · Omakase',
};

/** The order ledger. Reads the seam live, sorts newest first, hands the rows to
 *  the client table. A fresh order shows here the moment it is placed. */
export default async function OrdersPage() {
  const orders = await dataLayer.getOrders();

  const sorted = [...orders].sort(
    (a, b) =>
      new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime(),
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <Eyebrow>The desk</Eyebrow>
        <Display as="h1" size="md">
          Orders
        </Display>
      </header>

      <OrdersTable orders={sorted} />
    </div>
  );
}
