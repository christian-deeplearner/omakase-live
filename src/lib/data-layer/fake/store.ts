import type { Collection, Customer, Order, Product } from '@/lib/types';
import { collections } from './seed/collections';
import { buildProducts } from './seed/products';
import { buildCustomers } from './seed/customers';
import { buildSeedOrders, SEED_ORDER_REF_MAX } from './seed/orders-seed';

export interface FakeStore {
  collections: Collection[];
  products: Product[];
  customers: Customer[];
  orders: Order[];
  orderCounter: number;
}

function create(): FakeStore {
  const products = buildProducts();
  const customers = buildCustomers();
  const orders = buildSeedOrders(products, customers);

  return {
    collections,
    products,
    customers,
    orders,
    // New references start above the seeded range.
    orderCounter: SEED_ORDER_REF_MAX,
  };
}

const g = globalThis as unknown as { __omakaseStore?: FakeStore };
export const store: FakeStore = (g.__omakaseStore ??= create());
