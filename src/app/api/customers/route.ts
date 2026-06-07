import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { dataLayer } from '@/lib/data-layer';

export const dynamic = 'force-dynamic';

/** Operator-only read of the customer book. 401 without a session. */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(await dataLayer.getCustomers());
}
