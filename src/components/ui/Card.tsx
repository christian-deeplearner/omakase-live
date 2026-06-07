import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
  /** Apply interior padding. Defaults to true. */
  padded?: boolean;
}

export function Card({
  as,
  className,
  children,
  padded = true,
  ...props
}: CardProps & Record<string, unknown>) {
  const Component = (as ?? 'div') as ElementType;
  return (
    <Component
      className={cn(
        'bg-card border border-hairline rounded-card',
        padded && 'p-6',
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
