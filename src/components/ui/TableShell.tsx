import type {
  HTMLAttributes,
  TableHTMLAttributes,
  ThHTMLAttributes,
  TdHTMLAttributes,
} from 'react';
import { cn } from '@/lib/utils';

export type TableProps = TableHTMLAttributes<HTMLTableElement>;

/** Outer table. Wrap in an overflow-x-auto container at the call site if needed. */
export function Table({ className, ...props }: TableProps) {
  return (
    <table
      className={cn('w-full border-collapse text-sm', className)}
      {...props}
    />
  );
}

export function THead({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn(className)} {...props} />;
}

export function TBody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn(className)} {...props} />;
}

export function TR({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn('border-b border-hairline last:border-0', className)}
      {...props}
    />
  );
}

export interface THProps extends ThHTMLAttributes<HTMLTableCellElement> {
  /** Right-align for numeric columns and apply tabular figures downstream. */
  numeric?: boolean;
}

export function TH({ className, numeric, ...props }: THProps) {
  return (
    <th
      scope="col"
      className={cn(
        'px-4 py-2.5 font-mono text-xs font-normal tracking-[0.04em] text-muted',
        numeric ? 'text-right' : 'text-left',
        className,
      )}
      {...props}
    />
  );
}

export interface TDProps extends TdHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export function TD({ className, numeric, ...props }: TDProps) {
  return (
    <td
      className={cn(
        'px-4 py-3 align-middle text-ink',
        numeric && 'text-right font-mono tabular-nums',
        className,
      )}
      {...props}
    />
  );
}
