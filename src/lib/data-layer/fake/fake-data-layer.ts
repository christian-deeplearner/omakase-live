import type {
  Collection,
  Customer,
  Kpis,
  Order,
  OrderLine,
  Product,
} from '@/lib/types';
import type { CreateOrderInput, DataLayer } from '../types';
import { store } from './store';

function cloneCollections(): Collection[] {
  return store.collections
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => ({ ...c }));
}

function matchesFilter(
  product: Product,
  filter?: { collectionSlug?: string; available?: boolean; q?: string },
): boolean {
  if (!filter) return true;
  if (filter.collectionSlug && product.collectionSlug !== filter.collectionSlug) {
    return false;
  }
  if (filter.available === true && product.inventory <= 0) {
    return false;
  }
  if (filter.q) {
    const q = filter.q.toLowerCase().trim();
    const hay = `${product.name} ${product.description} ${product.collectionSlug}`.toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

function dateKey(iso: string): string {
  // YYYY-MM-DD
  return iso.slice(0, 10);
}

export const fakeDataLayer: DataLayer = {
  async getCollections(): Promise<Collection[]> {
    return cloneCollections();
  },

  async getCollection(slug: string): Promise<Collection | null> {
    const found = store.collections.find((c) => c.slug === slug);
    return found ? { ...found } : null;
  },

  async getProducts(filter): Promise<Product[]> {
    return store.products
      .filter((p) => matchesFilter(p, filter))
      .map((p) => ({ ...p, materials: [...p.materials] }));
  },

  async getProduct(slug: string): Promise<Product | null> {
    const found = store.products.find((p) => p.slug === slug);
    return found ? { ...found, materials: [...found.materials] } : null;
  },

  async createOrder(input: CreateOrderInput): Promise<Order> {
    // Price is resolved SERVER-SIDE. The client cannot send a price.
    const lines: OrderLine[] = input.items.map((item): OrderLine => {
      const product = store.products.find((p) => p.slug === item.productSlug);
      if (!product) {
        throw new Error(`Unknown product: ${item.productSlug}`);
      }
      const unitPrice = product.price;
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        qty: item.qty,
        unitPrice,
        lineTotal: unitPrice * item.qty,
      };
    });

    const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const total = subtotal;
    const reference = `OMK-${++store.orderCounter}`;
    const id = `ord_${store.orderCounter}`;
    const customerId = `cus_anon_${store.orderCounter}`;

    const order: Order = {
      id,
      reference,
      customerId,
      customerName: input.customer.name,
      customerEmail: input.customer.email,
      status: 'placed',
      lines,
      subtotal,
      total,
      placedAt: new Date().toISOString(),
      channel: 'store',
    };

    store.orders.unshift(order);
    return order;
  },

  async getOrders(): Promise<Order[]> {
    return store.orders.map((o) => ({
      ...o,
      lines: o.lines.map((l) => ({ ...l })),
    }));
  },

  async getOrder(ref: string): Promise<Order | null> {
    const found = store.orders.find((o) => o.reference === ref);
    return found
      ? { ...found, lines: found.lines.map((l) => ({ ...l })) }
      : null;
  },

  async getCustomers(): Promise<Customer[]> {
    return store.customers.map((c) => ({ ...c }));
  },

  async getKpis(): Promise<Kpis> {
    const orders = store.orders;
    const products = store.products;
    const customers = store.customers;

    // Revenue excludes cancelled orders.
    const liveOrders = orders.filter((o) => o.status !== 'cancelled');

    const revenue = liveOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = liveOrders.length;
    const avgOrderValue =
      orderCount > 0 ? Math.round(revenue / orderCount) : 0;
    const unitsSold = liveOrders.reduce(
      (sum, o) => sum + o.lines.reduce((s, l) => s + l.qty, 0),
      0,
    );
    const activeCustomers = customers.length;
    const lowStockCount = products.filter((p) => p.inventory < 10).length;

    // revenueByDay: last 14 days, zero-filled.
    const dayMs = 24 * 60 * 60 * 1000;
    const now = new Date();
    const todayKey = dateKey(now.toISOString());
    const byDayMap = new Map<string, number>();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * dayMs);
      byDayMap.set(dateKey(d.toISOString()), 0);
    }
    for (const o of liveOrders) {
      const key = dateKey(o.placedAt);
      if (byDayMap.has(key)) {
        byDayMap.set(key, (byDayMap.get(key) ?? 0) + o.total);
      }
    }
    // Ensure today's bucket exists even if range math drifts.
    if (!byDayMap.has(todayKey)) {
      byDayMap.set(todayKey, 0);
    }
    const revenueByDay = Array.from(byDayMap.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([date, amount]) => ({ date, amount }));

    // ordersByCollection.
    const collMap = new Map<
      string,
      { collectionSlug: Collection['slug']; name: string; orders: number; revenue: number }
    >();
    for (const c of store.collections) {
      collMap.set(c.slug, {
        collectionSlug: c.slug,
        name: c.name,
        orders: 0,
        revenue: 0,
      });
    }
    const productBySlug = new Map(products.map((p) => [p.slug, p]));
    for (const o of liveOrders) {
      const collectionsHit = new Set<string>();
      for (const line of o.lines) {
        const product = productBySlug.get(line.slug);
        if (!product) continue;
        const entry = collMap.get(product.collectionSlug);
        if (!entry) continue;
        entry.revenue += line.lineTotal;
        collectionsHit.add(product.collectionSlug);
      }
      for (const slug of collectionsHit) {
        const entry = collMap.get(slug);
        if (entry) entry.orders += 1;
      }
    }
    const ordersByCollection = store.collections
      .slice()
      .sort((a, b) => a.order - b.order)
      .map((c) => {
        const entry = collMap.get(c.slug);
        return (
          entry ?? {
            collectionSlug: c.slug,
            name: c.name,
            orders: 0,
            revenue: 0,
          }
        );
      });

    return {
      revenue,
      orderCount,
      avgOrderValue,
      unitsSold,
      activeCustomers,
      lowStockCount,
      revenueByDay,
      ordersByCollection,
    };
  },
};
