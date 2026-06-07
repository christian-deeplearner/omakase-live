'use client';

import { forwardRef, useId } from 'react';
import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Eyebrow } from './Eyebrow';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name'> {
  label: string;
  name: string;
  options: SelectOption[];
  error?: string;
  hint?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    { label, name, options, error, hint, className, id, ...selectProps },
    ref,
  ) {
    const reactId = useId();
    const selectId = id ?? `${name}-${reactId}`;
    const hintId = hint ? `${selectId}-hint` : undefined;
    const errorId = error ? `${selectId}-error` : undefined;

    return (
      <div className={cn('flex flex-col gap-1.5', className)}>
        <Eyebrow as="label" className="block" {...{ htmlFor: selectId }}>
          {label}
        </Eyebrow>
        <select
          ref={ref}
          id={selectId}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={cn(hintId, errorId) || undefined}
          className={cn(
            'h-10 w-full rounded-card border bg-card px-3 text-sm text-ink',
            'transition-colors duration-150 appearance-none',
            'focus:outline-none focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/40',
            error ? 'border-critical' : 'border-hairline',
          )}
          {...selectProps}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {hint && !error && (
          <p id={hintId} className="font-mono text-xs text-muted">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} className="font-mono text-xs text-critical">
            {error}
          </p>
        )}
      </div>
    );
  },
);
