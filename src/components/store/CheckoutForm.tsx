'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button, Field, Hairline, PriceTag } from '@/components/ui';
import { checkoutSchema } from '@/lib/schemas';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';
import { useCart } from './cart-context';

export function CheckoutForm() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
  }>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  const empty = items.length === 0;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (empty || submitting) return;

    const body = {
      customer: { name: name.trim(), email: email.trim() },
      // Client posts ONLY slug + qty. Price is resolved server-side.
      items: items.map((i) => ({ productSlug: i.slug, qty: i.qty })),
    };

    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      const errs: { name?: string; email?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'customer' && issue.path[1] === 'name') {
          errs.name = 'Enter your name.';
        }
        if (issue.path[0] === 'customer' && issue.path[1] === 'email') {
          errs.email = 'Enter a valid email.';
        }
      }
      setFieldErrors(errs);
      return;
    }

    setFieldErrors({});
    setFormError(undefined);
    setSubmitting(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });

      if (res.status !== 201) {
        setFormError('We could not place the order. Please try again.');
        setSubmitting(false);
        return;
      }

      const { order } = (await res.json()) as { order: { reference: string } };
      clear();
      router.push(`/order/${order.reference}`);
    } catch {
      setFormError('We could not reach the server. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-12 lg:grid-cols-[1fr_22rem]">
      <div className="flex flex-col gap-6">
        <Field
          label={storeContent.checkout.nameLabel}
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (fieldErrors.name) {
              setFieldErrors((p) => ({ ...p, name: undefined }));
            }
          }}
          placeholder={storeContent.checkout.namePlaceholder}
          error={fieldErrors.name}
          data-testid={TID.checkoutName}
        />
        <Field
          label={storeContent.checkout.emailLabel}
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((p) => ({ ...p, email: undefined }));
            }
          }}
          placeholder={storeContent.checkout.emailPlaceholder}
          error={fieldErrors.email}
          data-testid={TID.checkoutEmail}
        />

        {formError && (
          <p className="text-sm text-critical" role="alert">
            {formError}
          </p>
        )}

        <p className="text-sm text-muted">{storeContent.checkout.note}</p>
      </div>

      <aside className="flex flex-col gap-4 rounded-card border border-hairline bg-card p-6">
        <p className="font-mono text-xs tracking-[0.08em] text-muted">
          {storeContent.checkout.summaryLabel}
        </p>

        {empty ? (
          <p className="text-sm text-muted">{storeContent.cart.empty}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {items.map((item) => (
              <li
                key={item.slug}
                className="flex items-baseline justify-between gap-4 text-sm"
              >
                <span className="text-ink">
                  {item.name}
                  <span className="ml-1 text-muted">&times;{item.qty}</span>
                </span>
                <PriceTag
                  cents={item.price * item.qty}
                  size="sm"
                  className="shrink-0"
                />
              </li>
            ))}
          </ul>
        )}

        <Hairline />

        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-xs tracking-[0.08em] text-muted">
            {storeContent.cart.totalLabel}
          </span>
          <PriceTag cents={subtotal} size="md" />
        </div>

        <Button
          type="submit"
          disabled={empty || submitting}
          className="mt-2 w-full"
          data-testid={TID.checkoutSubmit}
        >
          {submitting ? 'Placing…' : storeContent.checkout.submitCta}
        </Button>

        {empty && (
          <Link
            href="/collections"
            className="text-center text-sm text-accent underline underline-offset-4"
          >
            {storeContent.cart.emptyCta}
          </Link>
        )}
      </aside>
    </form>
  );
}
