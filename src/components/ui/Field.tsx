'use client';

import { forwardRef, useId } from 'react';
import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { Eyebrow } from './Eyebrow';

export interface FieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name'> {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, name, type = 'text', error, hint, className, id, ...inputProps },
  ref,
) {
  const reactId = useId();
  const inputId = id ?? `${name}-${reactId}`;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Eyebrow as="label" className="block" {...{ htmlFor: inputId }}>
        {label}
      </Eyebrow>
      <input
        ref={ref}
        id={inputId}
        name={name}
        type={type}
        aria-invalid={error ? true : undefined}
        aria-describedby={cn(hintId, errorId) || undefined}
        className={cn(
          'h-10 w-full rounded-card border bg-card px-3 text-sm text-ink',
          'placeholder:text-muted/70',
          'transition-colors duration-150',
          'focus:outline-none focus:border-accent focus-visible:ring-2 focus-visible:ring-accent/40',
          error ? 'border-critical' : 'border-hairline',
        )}
        {...inputProps}
      />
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
});
