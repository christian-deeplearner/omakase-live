import { cn } from '@/lib/utils';

export interface HairlineProps {
  orientation?: 'h' | 'v';
  className?: string;
}

/** A 1px rule in the hairline token. Horizontal by default. */
export function Hairline({ orientation = 'h', className }: HairlineProps) {
  return (
    <div
      role="separator"
      aria-orientation={orientation === 'h' ? 'horizontal' : 'vertical'}
      className={cn(
        'bg-hairline shrink-0',
        orientation === 'h' ? 'h-px w-full' : 'w-px self-stretch',
        className,
      )}
    />
  );
}
