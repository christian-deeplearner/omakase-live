export const chartColors = {
  accent: 'var(--color-accent)',
  accentSoft: 'var(--color-accent-soft)',
  ink: 'var(--color-ink)',
  muted: 'var(--color-muted)',
  hairline: 'var(--color-hairline)',
  positive: 'var(--color-positive)',
  warning: 'var(--color-warning)',
  critical: 'var(--color-critical)',
  paperOnPanel: 'var(--color-paper-on-panel)',
} as const;

/** Thin, muted axes with mono ticks. Spread onto Recharts XAxis/YAxis. */
export const chartAxisProps = {
  stroke: chartColors.hairline,
  tick: {
    fill: chartColors.muted,
    fontSize: 11,
    fontFamily: 'var(--font-geist-mono)',
  },
  tickLine: false,
  axisLine: { stroke: chartColors.hairline },
} as const;

/** Thin, muted grid. Spread onto Recharts CartesianGrid. */
export const chartGridProps = {
  stroke: chartColors.hairline,
  strokeDasharray: '2 4',
  vertical: false,
} as const;
