import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeTone =
  | 'neutral'
  | 'positive'
  | 'warning'
  | 'critical'
  | 'live';

const tones: Record<BadgeTone, string> = {
  neutral: 'border border-hairline text-muted bg-transparent',
  positive: 'bg-positive/12 text-positive',
  warning: 'bg-warning/12 text-warning',
  critical: 'bg-critical/12 text-critical',
  live: 'bg-critical text-paper-on-panel',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

export function Badge({
  tone = 'neutral',
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-card px-2 py-0.5 font-mono text-xs leading-none',
        tones[tone],
        className,
      )}
      {...props}
    >
      {tone === 'live' && (
        <span
          aria-hidden="true"
          className="inline-block size-1.5 rounded-full bg-paper-on-panel animate-pulse"
        />
      )}
      {children}
    </span>
  );
}
