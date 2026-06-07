'use client';

import { useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button, Field } from '@/components/ui';
import { storeContent } from '@/content/store';

const notifyEmailSchema = z.string().email();

export function NotifyForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = notifyEmailSchema.safeParse(email.trim());
    if (!parsed.success) {
      setError('Enter a valid email.');
      return;
    }
    // Fictional label — no list exists. Acknowledge quietly, store nothing.
    setError(undefined);
    setDone(true);
    setEmail('');
  }

  if (done) {
    return (
      <p className="text-sm text-paper-on-panel/80">
        Noted. We&rsquo;ll write before a drop.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <Field
        label={storeContent.footer.listTitle}
        name="notify-email"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (error) setError(undefined);
        }}
        placeholder={storeContent.footer.emailPlaceholder}
        error={error}
        className="w-full sm:max-w-xs [&_label]:text-paper-on-panel/70 [&_input]:bg-panel-2 [&_input]:text-paper-on-panel"
      />
      <Button type="submit" variant="primary" className="shrink-0">
        {storeContent.footer.notifyCta}
      </Button>
    </form>
  );
}
