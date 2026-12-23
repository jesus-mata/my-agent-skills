import { DeskError } from '../shared/errors.js';
import { monthOf, yearOf } from '../shared/dates.js';
import { getCustomer } from '../customers/customers.js';

function inMonth(ms, year, month) {
  return yearOf(ms) === year && monthOf(ms) === month;
}

export function monthlyRevenue(ctx, year, month) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new DeskError('invalid_input', 'year and month must be integers, month 1 to 12');
  }
  let invoiced = 0;
  let collected = 0;
  for (const invoice of ctx.store.invoices.values()) {
    if (invoice.status !== 'void' && inMonth(invoice.issuedAt, year, month)) invoiced += invoice.total;
  }
  for (const payment of ctx.store.payments.values()) {
    if (inMonth(payment.receivedAt, year, month)) collected += payment.amount - payment.refunded;
  }
  return { year, month, invoiced, collected };
}

export function revenueBySegment(ctx, year) {
  if (!Number.isInteger(year)) throw new DeskError('invalid_input', 'year must be an integer');
  const totals = { smb: 0, midmarket: 0, enterprise: 0 };
  for (const invoice of ctx.store.invoices.values()) {
    if (invoice.status === 'void' || yearOf(invoice.issuedAt) !== year) continue;
    const { segment } = getCustomer(ctx, invoice.customerId);
    totals[segment] += invoice.total;
  }
  return totals;
}
