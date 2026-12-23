import { DAY_MS } from '../shared/dates.js';
import { getOpenInvoice } from './invoices.js';

export const GRACE_DAYS = 3;
export const DAILY_RATE = 0.001;
export const MAX_FEE_RATE = 0.1;

export function lateFeeFor(invoice, now) {
  const daysLate = Math.floor((now - invoice.dueAt) / DAY_MS);
  if (daysLate <= GRACE_DAYS) return 0;
  const balance = invoice.total - invoice.paid;
  return Math.min(Math.round(balance * DAILY_RATE * daysLate), Math.round(balance * MAX_FEE_RATE));
}

export function applyLateFee(ctx, invoiceId) {
  const invoice = getOpenInvoice(ctx, invoiceId);
  invoice.lateFee = lateFeeFor(invoice, ctx.now);
  return invoice;
}
