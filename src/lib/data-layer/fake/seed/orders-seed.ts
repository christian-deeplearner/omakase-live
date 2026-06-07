import { faker } from '@faker-js/faker';
import type {
  Customer,
  Order,
  OrderLine,
  OrderStatus,
  Product,
} from '@/lib/types';
import { reseed } from './seed';

const STATUSES: OrderStatus[] = [
  'placed',
  'paid',
  'fulfilled',
  'shipped',
  'cancelled',
];

const SEED_ORDER_COUNT = 50;

/**
 * Build ~50 historical orders referencing real products/customers.
 * placedAt is spread over the last ~21 days so the command-center charts and
 * revenueByDay are populated on boot. Deterministic via reseed(200).
 */
export function buildSeedOrders(
  products: Product[],
  customers: Customer[],
): Order[] {
  reseed(200);
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const orders: Order[] = [];
  for (let i = 0; i < SEED_ORDER_COUNT; i++) {
    const customer = faker.helpers.arrayElement(customers);
    const status = faker.helpers.arrayElement(STATUSES);
    const lineCount = faker.number.int({ min: 1, max: 3 });
    const channel = faker.helpers.arrayElement<'store' | 'drop'>([
      'store',
      'drop',
    ]);
    const dayOffset = faker.number.int({ min: 0, max: 20 });
    const secondsOffset = faker.number.int({ min: 0, max: 86399 });

    const chosen = faker.helpers.arrayElements(products, lineCount);
    const lines: OrderLine[] = chosen.map((product): OrderLine => {
      const qty = faker.number.int({ min: 1, max: 2 });
      const unitPrice = product.price;
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        qty,
        unitPrice,
        lineTotal: unitPrice * qty,
      };
    });

    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const total = subtotal;
    const placedAt = new Date(
      now - dayOffset * dayMs - secondsOffset * 1000,
    ).toISOString();

    orders.push({
      id: `ord_${10001 + i}`,
      reference: `OMK-${10001 + i}`,
      customerId: customer.id,
      customerName: customer.name,
      customerEmail: customer.email,
      status,
      lines,
      subtotal,
      total,
      placedAt,
      channel,
    });
  }

  // Newest-first.
  orders.sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime(),
  );
  return orders;
}

export const SEED_ORDER_REF_MAX = 10001 + SEED_ORDER_COUNT - 1;
