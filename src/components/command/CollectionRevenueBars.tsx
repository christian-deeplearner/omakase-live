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
import { formatMoney } from '@/lib/utils';
import type { CollectionDatum } from './CollectionBars';

/**
 * Revenue by line. The companion to CollectionBars: where that reads volume,
 * this reads trade. Same calm horizontal set, tinted soft accent.
 */
export function CollectionRevenueBars({ data }: { data: CollectionDatum[] }) {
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
            tickFormatter={(v: number) => formatMoney(v)}
            {...chartAxisProps}
          />
          <YAxis type="category" dataKey="name" width={84} {...chartAxisProps} />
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
            formatter={(value) => [formatMoney(Number(value)), 'Revenue']}
          />
          <Bar dataKey="revenue" radius={[0, 3, 3, 0]} barSize={18}>
            {data.map((d) => (
              <Cell key={d.collectionSlug} fill={chartColors.accentSoft} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
