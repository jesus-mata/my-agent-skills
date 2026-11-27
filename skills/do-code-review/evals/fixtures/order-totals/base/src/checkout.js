import { total } from './pricing.js';

export function checkout(order) {
  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new Error('empty order');
  }
  return total(order.items);
}
