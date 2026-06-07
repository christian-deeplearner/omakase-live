import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/session';
import { commandContent } from '@/content/command';
import { Display, Eyebrow, HonestyBadge } from '@/components/ui';
import { LoginForm } from '@/components/command/LoginForm';

export const metadata: Metadata = {
  title: 'Command · Omakase',
};

export default async function LoginPage() {
  // Already signed in? Send straight through.
  const session = await getSession();
  if (session) redirect('/command');

  const { login: copy, brand } = commandContent;

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-start gap-4">
          <div className="flex items-center gap-3">
            <Eyebrow className="tracking-[0.18em] text-ink">
              {brand.name} · {brand.label}
            </Eyebrow>
            <HonestyBadge />
          </div>
          <Display as="h1" size="md">
            {copy.title}
          </Display>
          <p className="text-sm text-muted">{copy.subtitle}</p>
        </div>

        <LoginForm />
      </div>
    </main>
  );
}
