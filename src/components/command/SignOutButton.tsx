'use client';

import { useTransition } from 'react';
import { logout } from '@/lib/auth/actions';
import { commandContent } from '@/content/command';
import { cn } from '@/lib/utils';

/**
 * Sign-out control. Calls the logout server action (which clears the cookie
 * and redirects to /login). Styled quiet on the dark panel.
 */
export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => logout())}
      className={cn(
        'font-mono text-xs tracking-[0.04em] text-paper-on-panel/55',
        'underline underline-offset-4 transition-colors',
        'hover:text-paper-on-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        'disabled:opacity-50 disabled:pointer-events-none',
      )}
    >
      {commandContent.signOut}
    </button>
  );
}
