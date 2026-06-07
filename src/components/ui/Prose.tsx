import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ProseProps {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}

/**
 * Body copy wrapper. Relaxed leading, prose measure.
 * <em> renders as Newsreader serif italic — a quiet editorial accent.
 */
export function Prose({ as, className, children }: ProseProps) {
  const Component = (as ?? 'div') as ElementType;
  return (
    <Component
      className={cn(
        'max-w-prose leading-relaxed text-ink',
        '[&_em]:font-serif [&_em]:italic [&_em]:text-ink',
        '[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4',
        '[&_p+p]:mt-4',
        className,
      )}
    >
      {children}
    </Component>
  );
}
