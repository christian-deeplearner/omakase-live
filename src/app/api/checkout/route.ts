import { NextResponse, type NextRequest } from 'next/server';
import { dataLayer } from '@/lib/data-layer';
import { checkoutSchema } from '@/lib/schemas';

// The client posts only { customer, items:[{ productSlug, qty }] }.
// Price is resolved server-side inside the data layer — never trusted from the client.
export async function POST(req: NextRequest): Promise<NextResponse> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const order = await dataLayer.createOrder(parsed.data);
    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to place order' }, { status: 422 });
  }
}
