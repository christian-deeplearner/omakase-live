import type { Metadata } from 'next';
import { dataLayer } from '@/lib/data-layer';
import { commandContent } from '@/content/command';
import { formatMoney, formatNumber } from '@/lib/utils';
import { Card, Display, Eyebrow, KpiStat } from '@/components/ui';
import { RevenueChart } from '@/components/command/RevenueChart';
import { CollectionBars } from '@/components/command/CollectionBars';
import { CollectionRevenueBars } from '@/components/command/CollectionRevenueBars';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Analytics · Command · Omakase',
};

/** The longer read. Revenue over time, then volume and trade by line, all
 *  themed from the seam. Force-dynamic so a fresh order moves the numbers. */
export default async function AnalyticsPage() {
  const kpis = await dataLayer.getKpis();
  const { kpi } = commandContent;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1">
        <Eyebrow>The longer read</Eyebrow>
        <Display as="h1" size="md">
          Analytics
        </Display>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-5">
          <KpiStat label={kpi.revenue} value={formatMoney(kpis.revenue)} />
        </Card>
        <Card className="p-5">
          <KpiStat label={kpi.orderCount} value={formatNumber(kpis.orderCount)} />
        </Card>
        <Card className="p-5">
          <KpiStat
            label={kpi.avgOrderValue}
            value={formatMoney(kpis.avgOrderValue)}
          />
        </Card>
        <Card className="p-5">
          <KpiStat label={kpi.unitsSold} value={formatNumber(kpis.unitsSold)} />
        </Card>
      </div>

      <Card>
        <Eyebrow className="mb-4">{kpi.revenueByDay}</Eyebrow>
        <RevenueChart data={kpis.revenueByDay} />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <Eyebrow className="mb-4">{kpi.ordersByCollection}</Eyebrow>
          <CollectionBars data={kpis.ordersByCollection} />
        </Card>
        <Card>
          <Eyebrow className="mb-4">Revenue by line</Eyebrow>
          <CollectionRevenueBars data={kpis.ordersByCollection} />
        </Card>
      </div>
    </div>
  );
}
