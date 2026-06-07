import Link from 'next/link';
import { notFound } from 'next/navigation';
import { dataLayer } from '@/lib/data-layer';
import { Eyebrow, Hairline, PriceTag, buttonClasses } from '@/components/ui';
import { storeContent } from '@/content/store';
import { TID } from '@/../e2e/selectors';

export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ ref: string }>;
}) {
  const { ref } = await params;
  const order = await dataLayer.getOrder(ref);
  if (!order) notFound();

  const { confirmation } = storeContent;

  return (
    <div
      data-testid={TID.orderConfirmation}
      className="mx-auto max-w-2xl px-6 py-20"
    >
      <Eyebrow>{storeContent.brand.glyph}</Eyebrow>
      <h1 className="mt-4 font-sans text-4xl font-semibold tracking-[-0.02em] text-ink">
        {confirmation.title}
      </h1>
      <p className="mt-4 text-muted">{confirmation.body}</p>

      <div className="mt-10 rounded-card border border-hairline bg-card p-6">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-xs tracking-[0.08em] text-muted">
            {confirmation.referenceLabel}
          </span>
          <span
            data-testid={TID.orderConfirmationId}
            className="font-mono text-sm text-ink"
          >
            {order.reference}
          </span>
        </div>

        <Hairline className="my-4" />

        <ul className="flex flex-col gap-2">
          {order.lines.map((line) => (
            <li
              key={line.slug}
              className="flex items-baseline justify-between gap-4 text-sm"
            >
              <span className="text-ink">
                {line.name}
                <span className="ml-1 text-muted">&times;{line.qty}</span>
              </span>
              <PriceTag cents={line.lineTotal} size="sm" />
            </li>
          ))}
        </ul>

        <Hairline className="my-4" />

        <div className="flex items-baseline justify-between gap-4">
          <span className="font-mono text-xs tracking-[0.08em] text-muted">
            {confirmation.totalLabel}
          </span>
          <span data-testid={TID.orderConfirmationTotal}>
            <PriceTag cents={order.total} size="md" />
          </span>
        </div>
      </div>

      <div className="mt-10">
        <Link href="/collections" className={buttonClasses('ghost', 'md')}>
          {confirmation.continueCta}
        </Link>
      </div>
    </div>
  );
}
