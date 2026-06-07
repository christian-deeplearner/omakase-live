import Link from 'next/link';
import { Eyebrow } from '@/components/ui';
import { storeContent } from '@/content/store';
import { NotifyForm } from './NotifyForm';

export function StoreFooter() {
  return (
    <footer className="mt-24 bg-panel text-paper-on-panel">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-12 md:grid-cols-2">
          <div className="max-w-md">
            <p className="font-sans text-2xl font-semibold tracking-[-0.02em]">
              {storeContent.footer.listTitle}
            </p>
            <p className="mt-2 text-sm text-paper-on-panel/70">
              {storeContent.footer.listBody}
            </p>
            <div className="mt-6">
              <NotifyForm />
            </div>
          </div>

          <div className="md:text-right">
            <Eyebrow className="text-paper-on-panel/60">
              {storeContent.brand.glyph}
            </Eyebrow>
            <nav className="mt-4 flex flex-col gap-2 md:items-end">
              {storeContent.footer.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-paper-on-panel/80 transition-colors hover:text-paper-on-panel"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <p className="mt-16 text-xs text-paper-on-panel/50">
          {storeContent.footer.rights}
        </p>
      </div>
    </footer>
  );
}
