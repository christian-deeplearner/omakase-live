import { cn } from '@/lib/utils';

// Server-safe styling helper (no "use client"): pure string composition, so it can be
// called from Server Components (e.g. a styled Next <Link>) as well as the client Button.

export type ButtonVariant = 'primary' | 'ghost' | 'quiet';
export type ButtonSize = 'sm' | 'md';

const base =
  'inline-flex items-center justify-center font-sans font-medium rounded-card ' +
  'transition-colors duration-150 select-none ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 ' +
  'disabled:opacity-50 disabled:pointer-events-none';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-paper-on-panel hover:bg-accent/90 active:bg-accent/80',
  ghost:
    'border border-hairline text-ink bg-transparent hover:bg-accent-soft/40 active:bg-accent-soft/60',
  quiet:
    'text-accent underline underline-offset-4 decoration-from-font hover:text-accent/80 bg-transparent',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
};

// `quiet` reads as a text link, so it should not carry the boxed sizing padding/height.
const quietSizes: Record<ButtonSize, string> = {
  sm: 'text-xs gap-1.5',
  md: 'text-sm gap-2',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  const sizeClass = variant === 'quiet' ? quietSizes[size] : sizes[size];
  return cn(base, variants[variant], sizeClass, className);
}
