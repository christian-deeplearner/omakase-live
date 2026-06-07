import { Card, KpiStat } from '@/components/ui';
import { formatMoney, formatNumber } from '@/lib/utils';
import { commandContent } from '@/content/command';
import type { Kpis } from '@/lib/types';

/**
 * The headline metrics row. Server component — pure presentation over the
 * Kpis seam. Each metric is a Card-wrapped KpiStat for the panelled grid.
 */
export function KpiGrid({ kpis }: { kpis: Kpis }) {
  const { kpi } = commandContent;

  const stats: { label: string; value: string }[] = [
    { label: kpi.revenue, value: formatMoney(kpis.revenue) },
    { label: kpi.orderCount, value: formatNumber(kpis.orderCount) },
    { label: kpi.avgOrderValue, value: formatMoney(kpis.avgOrderValue) },
    { label: kpi.unitsSold, value: formatNumber(kpis.unitsSold) },
    { label: kpi.activeCustomers, value: formatNumber(kpis.activeCustomers) },
    { label: kpi.lowStockCount, value: formatNumber(kpis.lowStockCount) },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {stats.map((s) => (
        <Card key={s.label} className="p-5">
          <KpiStat label={s.label} value={s.value} />
        </Card>
      ))}
    </div>
  );
}
