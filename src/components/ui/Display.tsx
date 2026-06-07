import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type DisplayTag = 'h1' | 'h2' | 'h3';
export type DisplaySize = 'xl' | 'lg' | 'md';

const sizes: Record<DisplaySize, string> = {
  xl: 'text-4xl sm:text-5xl lg:text-6xl',
  lg: 'text-3xl sm:text-4xl',
  md: 'text-2xl sm:text-3xl',
};

export interface DisplayProps {
  as?: DisplayTag;
  size?: DisplaySize;
  className?: string;
  children?: ReactNode;
}

/**
 * Large sans heading. Mixed-case — NEVER uppercase.
 * Tight tracking gives the spare, certain register.
 */
export function Display({
  as = 'h2',
  size = 'lg',
  className,
  children,
}: DisplayProps) {
  const Component = as;
  return (
    <Component
      className={cn(
        'font-sans font-semibold tracking-[-0.02em] text-ink text-balance',
        sizes[size],
        className,
      )}
    >
      {children}
    </Component>
  );
}
