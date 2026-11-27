const TAX_PERCENT = 8;
const SHIPPING_FEE = 500;
const FREE_SHIPPING_FROM = 5000;

export function subtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function total(items) {
  const net = subtotal(items);
  const shipping = net >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  const tax = Math.floor((net * TAX_PERCENT) / 100);
  return { subtotal: net, shipping, tax, total: net + shipping + tax };
}
