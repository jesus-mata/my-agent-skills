import { discountFor } from './discounts.js';

const TAX_PERCENT = 8;
const SHIPPING_FEE = 500;
const FREE_SHIPPING_FROM = 5000;

export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function total(items, code) {
  const gross = subtotal(items);
  const discount = code ? discountFor(code, gross) : 0;
  const net = gross - discount;
  const shipping = gross >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const tax = Math.floor((net * TAX_PERCENT) / 100);
  return { subtotal: gross, discount, shipping, tax, total: net + shipping + tax };
}
