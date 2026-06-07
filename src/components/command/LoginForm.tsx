'use client';

import { useActionState } from 'react';
import { login, type LoginState } from '@/lib/auth/actions';
import { commandContent } from '@/content/command';
import { Button, Field } from '@/components/ui';
import { TID } from '../../../e2e/selectors';

const initialState: LoginState = {};

/**
 * Calm operator login. Drives the `login` server action via useActionState;
 * on success the action sets the session cookie and redirects to /command.
 * The bad-credential message renders inline. Demo cred is hinted as honesty.
 */
export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);
  const { login: copy } = commandContent;

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      <Field
        label={copy.emailLabel}
        name="email"
        type="email"
        autoComplete="username"
        placeholder={copy.emailPlaceholder}
        required
        data-testid={TID.loginEmail}
      />
      <Field
        label={copy.passwordLabel}
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder={copy.passwordPlaceholder}
        required
        data-testid={TID.loginPassword}
      />

      {state.error && (
        <p role="alert" className="font-mono text-xs text-critical">
          {state.error}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        className="w-full"
        data-testid={TID.loginSubmit}
      >
        {pending ? '…' : copy.submitCta}
      </Button>

      <p className="pt-2 font-mono text-xs text-muted">{copy.hint}</p>
    </form>
  );
}
