import { isKnownCode } from './discounts.js';
import { total } from './pricing.js';

export function checkout(order) {
  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new Error('empty order');
  }
  if (order.code !== undefined && !isKnownCode(order.code)) {
    throw new Error('unknown discount code');
  }
  return total(order.items, order.code);
}
