'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  chartColors,
  chartAxisProps,
  chartGridProps,
} from '@/lib/chart-theme';
import { formatMoney, formatNumber } from '@/lib/utils';
import type { Kpis } from '@/lib/types';

export type CollectionDatum = Kpis['ordersByCollection'][number];

/**
 * Orders by line, as a horizontal bar set. Revenue tints the bar; the tooltip
 * carries both order count and revenue so the operator reads the trade-off.
 */
export function CollectionBars({ data }: { data: CollectionDatum[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 12, bottom: 0, left: 8 }}
        >
          <CartesianGrid {...chartGridProps} horizontal={false} vertical />
          <XAxis
            type="number"
            tickFormatter={(v: number) => formatNumber(v)}
            {...chartAxisProps}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={84}
            {...chartAxisProps}
          />
          <Tooltip
            cursor={{ fill: chartColors.accentSoft, fillOpacity: 0.3 }}
            contentStyle={{
              background: chartColors.paperOnPanel,
              border: `1px solid ${chartColors.hairline}`,
              borderRadius: 12,
              fontSize: 12,
              fontFamily: 'var(--font-geist-mono)',
              color: chartColors.ink,
            }}
            formatter={(value, _name, item) => {
              const datum = item?.payload as CollectionDatum | undefined;
              return [
                `${formatNumber(Number(value))} · ${formatMoney(datum?.revenue ?? 0)}`,
                'Orders · Revenue',
              ];
            }}
          />
          <Bar dataKey="orders" radius={[0, 3, 3, 0]} barSize={18}>
            {data.map((d) => (
              <Cell key={d.collectionSlug} fill={chartColors.accent} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
