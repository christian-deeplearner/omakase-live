import { cn } from '@/lib/utils';
import { formatMoney } from '@/lib/utils';

export type PriceTagSize = 'sm' | 'md' | 'lg';

const sizes: Record<PriceTagSize, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl',
};

export interface PriceTagProps {
  /** Integer cents. */
  cents: number;
  size?: PriceTagSize;
  className?: string;
}

/** Display-only price. Renders formatMoney(cents) in mono tabular figures. Never an input. */
export function PriceTag({ cents, size = 'md', className }: PriceTagProps) {
  return (
    <span
      className={cn(
        'font-mono tabular-nums text-ink',
        sizes[size],
        className,
      )}
    >
      {formatMoney(cents)}
    </span>
  );
}
