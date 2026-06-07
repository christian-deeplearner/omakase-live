import type { Metadata } from 'next';
import { dataLayer } from '@/lib/data-layer';
import { commandContent } from '@/content/command';
import { formatDate } from '@/lib/utils';
import {
  Badge,
  Card,
  Display,
  Eyebrow,
  Hairline,
  LinkButton,
  PriceTag,
} from '@/components/ui';
import { KpiGrid } from '@/components/command/KpiGrid';
import { RevenueChart } from '@/components/command/RevenueChart';
import { CollectionBars } from '@/components/command/CollectionBars';
import { statusLabel, statusTone } from '@/components/command/status';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Overview · Command · Omakase',
};

/** The operator's first read of the day. Headline metrics, two charts, a tail
 *  of the newest orders. Reads the seam live so a fresh order shows at once. */
export default async function OverviewPage() {
  const [kpis, orders] = await Promise.all([
    dataLayer.getKpis(),
    dataLayer.getOrders(),
  ]);

  const recent = [...orders]
    .sort(
      (a, b) =>
        new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime(),
    )
    .slice(0, 5);

  const { kpi } = commandContent;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <Eyebrow>{commandContent.brand.subtitle}</Eyebrow>
        <Display as="h1" size="md">
          Overview
        </Display>
      </header>

      <KpiGrid kpis={kpis} />

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <Eyebrow className="mb-4">{kpi.revenueByDay}</Eyebrow>
          <RevenueChart data={kpis.revenueByDay} />
        </Card>
        <Card className="lg:col-span-2">
          <Eyebrow className="mb-4">{kpi.ordersByCollection}</Eyebrow>
          <CollectionBars data={kpis.ordersByCollection} />
        </Card>
      </div>

      <Card padded={false}>
        <div className="flex items-center justify-between p-6">
          <Eyebrow>Latest orders</Eyebrow>
          <LinkButton href="/command/orders" variant="quiet" size="sm">
            All orders
          </LinkButton>
        </div>
        <Hairline />
        <ul>
          {recent.map((order) => (
            <li
              key={order.id}
              className="flex items-center justify-between gap-4 border-b border-hairline px-6 py-4 last:border-0"
            >
              <div className="flex min-w-0 flex-col">
                <span className="font-mono text-xs text-ink">
                  {order.reference}
                </span>
                <span className="truncate text-sm text-muted">
                  {order.customerName} · {order.customerEmail}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <Badge tone={statusTone(order.status)}>
                  {statusLabel(order.status)}
                </Badge>
                <span className="hidden font-mono text-xs text-muted sm:inline">
                  {formatDate(order.placedAt)}
                </span>
                <PriceTag cents={order.total} size="sm" />
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
