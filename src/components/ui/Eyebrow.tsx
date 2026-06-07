import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface EyebrowProps {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/**
 * Small mono kicker label. Mixed-case by design — NEVER force-uppercase.
 * Letter-spacing carries the typographic weight instead.
 */
export function Eyebrow({ as, className, children }: EyebrowProps) {
  const Component = (as ?? 'p') as ElementType;
  return (
    <Component
      className={cn(
        'font-mono text-xs tracking-[0.08em] text-muted',
        className,
      )}
    >
      {children}
    </Component>
  );
}
