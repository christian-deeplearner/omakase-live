import type { Metadata } from 'next';
import './globals.css';
import { fontVariables } from '@/lib/fonts';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Omakase — Leave it to us.',
  description: 'Curated essentials, chosen for you. Considered, calm, and built to last.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
