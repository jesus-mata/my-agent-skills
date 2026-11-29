import { fail, ok } from '../shared/result.js';
import { DAY_MS } from '../shared/time.js';
import { getInvoice } from './invoices.js';

export const GRACE_DAYS = 3;
export const DAILY_RATE = 0.001;
export const MAX_FEE_RATE = 0.1;

export function applyLateFee(store, invoiceId, now) {
  const found = getInvoice(store, invoiceId);
  if (!found.ok) return found;
  const invoice = found.value;
  if (invoice.status !== 'open') return fail('not_open', `${invoice.number} is ${invoice.status}`);
  const daysLate = Math.ceil((now - invoice.dueAt) / DAY_MS);
  const balance = invoice.total - invoice.paid;
  invoice.lateFee = daysLate <= GRACE_DAYS
    ? 0
    : Math.min(Math.round(balance * DAILY_RATE * daysLate), Math.round(balance * MAX_FEE_RATE));
  return ok(invoice);
}
