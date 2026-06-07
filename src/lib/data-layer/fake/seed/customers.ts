import { faker } from '@faker-js/faker';
import type { Customer, CustomerSegment } from '@/lib/types';
import { reseed } from './seed';

const SEGMENTS: CustomerSegment[] = ['new', 'returning', 'vip'];

export function buildCustomers(): Customer[] {
  reseed(100);
  const customers: Customer[] = [];
  for (let i = 0; i < 24; i++) {
    const name = faker.person.fullName();
    const email = faker.internet.email({
      firstName: name.split(' ')[0],
      lastName: name.split(' ')[1] ?? 'omakase',
      provider: 'example.com',
    });
    const joinedAt = faker.date
      .between({ from: '2024-06-01T00:00:00.000Z', to: '2026-04-01T00:00:00.000Z' })
      .toISOString();
    const segment = faker.helpers.arrayElement(SEGMENTS);
    const ordersCount = faker.number.int({ min: 1, max: 22 });
    const lifetimeValue = faker.number.int({ min: 14000, max: 480000 });

    const num = String(i + 1).padStart(5, '0');
    customers.push({
      id: `cus_${num}`,
      name,
      email: email.toLowerCase(),
      joinedAt,
      ordersCount,
      lifetimeValue,
      segment,
    });
  }
  return customers;
}
