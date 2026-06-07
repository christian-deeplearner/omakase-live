import { CheckoutForm } from '@/components/store/CheckoutForm';
import { storeContent } from '@/content/store';

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="font-sans text-3xl font-semibold tracking-[-0.02em] text-ink">
        {storeContent.checkout.title}
      </h1>
      <div className="mt-10">
        <CheckoutForm />
      </div>
    </div>
  );
}
