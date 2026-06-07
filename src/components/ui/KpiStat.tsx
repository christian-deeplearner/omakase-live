import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Eyebrow } from './Eyebrow';
import { Badge, type BadgeTone } from './Badge';

export interface KpiDelta {
  label: string;
  tone?: BadgeTone;
}

export interface KpiStatProps {
  label: string;
  value: ReactNode;
  /** Optional change indicator rendered as a Badge. */
  delta?: KpiDelta;
  className?: string;
}

/** A single key metric: eyebrow label, large sans value, optional delta badge. */
export function KpiStat({ label, value, delta, className }: KpiStatProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Eyebrow>{label}</Eyebrow>
      <div className="flex items-baseline gap-2">
        <span className="font-sans text-2xl sm:text-3xl font-semibold tracking-[-0.02em] tabular-nums text-ink">
          {value}
        </span>
        {delta && (
          <Badge tone={delta.tone ?? 'neutral'}>{delta.label}</Badge>
        )}
      </div>
    </div>
  );
}
