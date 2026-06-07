import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SectionPanelProps {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/** Dark band — sumi panel with paper text. For position statements and feature bands. */
export function SectionPanel({ as, className, children }: SectionPanelProps) {
  const Component = (as ?? 'section') as ElementType;
  return (
    <Component
      className={cn(
        'bg-panel text-paper-on-panel rounded-card p-8 sm:p-12',
        className,
      )}
    >
      {children}
    </Component>
  );
}
