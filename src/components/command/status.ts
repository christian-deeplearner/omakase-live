import type { OrderStatus } from '@/lib/types';
import type { BadgeTone } from '@/components/ui';
import { commandContent } from '@/content/command';

/** Map an order status to a Badge tone. Calm, legible, no shouting. */
export function statusTone(status: OrderStatus): BadgeTone {
  switch (status) {
    case 'paid':
    case 'fulfilled':
    case 'shipped':
      return 'positive';
    case 'cancelled':
      return 'critical';
    case 'placed':
    default:
      return 'neutral';
  }
}

/** Human label for a status, from content. */
export function statusLabel(status: OrderStatus): string {
  return commandContent.status[status];
}
