import { isKnownCode } from './discounts.js';
import { normalize } from './normalize.js';
import { total } from './pricing.js';

export function checkout(order) {
  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new Error('empty order');
  }
  const code = normalize(order.code);
  if (code !== undefined && !isKnownCode(code)) {
    throw new Error('unknown discount code');
  }
  return total(order.items, code);
}
