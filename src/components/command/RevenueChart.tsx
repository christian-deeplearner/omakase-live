'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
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

export interface RevenuePoint {
  date: string;
  amount: number;
}

function shortDate(iso: string): string {
  // iso is YYYY-MM-DD; render as a terse M/D tick.
  const d = new Date(`${iso}T00:00:00`);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

/** Revenue over time. Soft accent area, thin muted axes. */
export function RevenueChart({ data }: { data: RevenuePoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={chartColors.accent}
                stopOpacity={0.28}
              />
              <stop
                offset="100%"
                stopColor={chartColors.accent}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid {...chartGridProps} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            minTickGap={24}
            {...chartAxisProps}
          />
          <YAxis
            width={56}
            tickFormatter={(v: number) => formatMoney(v)}
            {...chartAxisProps}
          />
          <Tooltip
            cursor={{ stroke: chartColors.hairline }}
            contentStyle={{
              background: chartColors.paperOnPanel,
              border: `1px solid ${chartColors.hairline}`,
              borderRadius: 12,
              fontSize: 12,
              fontFamily: 'var(--font-geist-mono)',
              color: chartColors.ink,
            }}
            labelFormatter={(label) => String(label)}
            formatter={(value) => [formatMoney(Number(value)), 'Revenue']}
          />
          <Area
            type="monotone"
            dataKey="amount"
            stroke={chartColors.accent}
            strokeWidth={1.5}
            fill="url(#revenueFill)"
            dot={false}
            activeDot={{ r: 3, fill: chartColors.accent }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
