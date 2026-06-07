import type {
  Collection,
  Customer,
  Kpis,
  Order,
  Product,
} from '@/lib/types';

export interface CreateOrderInput {
  customer: { name: string; email: string };
  items: { productSlug: string; qty: number }[];
}

export interface DataLayer {
  getCollections(): Promise<Collection[]>;
  getCollection(slug: string): Promise<Collection | null>;
  getProducts(filter?: {
    collectionSlug?: string;
    available?: boolean;
    q?: string;
  }): Promise<Product[]>;
  getProduct(slug: string): Promise<Product | null>;
  createOrder(input: CreateOrderInput): Promise<Order>;
  getOrders(): Promise<Order[]>;
  getOrder(ref: string): Promise<Order | null>;
  getCustomers(): Promise<Customer[]>;
  getKpis(): Promise<Kpis>;
}
