import { cn } from '@/lib/utils';

export interface SkeletonProps {
  className?: string;
}

/** Loading placeholder. Size it with className. */
export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-accent-soft/40 animate-pulse rounded-card',
        className,
      )}
    />
  );
}
