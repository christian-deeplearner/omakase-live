export type CollectionSlug = 'kinari' | 'sumi' | 'ai' | 'hinoki' | 'kuro' | 'shiro';

export interface Collection {
  id: string;
  slug: CollectionSlug;
  name: string;
  glyph: string;
  tagline: string;
  character: string;
  blurb: string;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  collectionSlug: CollectionSlug;
  price: number; /* cents */
  description: string;
  materials: string[];
  image: string;
  isLimited: boolean;
  inventory: number;
  dropNumber: number | null;
  editionSize: number | null;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export type OrderStatus = 'placed' | 'paid' | 'fulfilled' | 'shipped' | 'cancelled';

export interface OrderLine {
  productId: string;
  slug: string;
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  reference: string; /* OMK-##### */
  customerId: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  lines: OrderLine[];
  subtotal: number;
  total: number;
  placedAt: string;
  channel: 'store' | 'drop';
}

export type CustomerSegment = 'new' | 'returning' | 'vip';

export interface Customer {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  ordersCount: number;
  lifetimeValue: number;
  segment: CustomerSegment;
}

export interface Kpis {
  revenue: number;
  orderCount: number;
  avgOrderValue: number;
  unitsSold: number;
  activeCustomers: number;
  lowStockCount: number;
  revenueByDay: { date: string; amount: number }[];
  ordersByCollection: {
    collectionSlug: CollectionSlug;
    name: string;
    orders: number;
    revenue: number;
  }[];
}
