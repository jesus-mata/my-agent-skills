import { fail, ok } from '../shared/result.js';
import { monthOf, yearOf } from '../shared/time.js';
import { getCustomer } from '../customers/customers.js';

function inMonth(ms, year, month) {
  return yearOf(ms) === year && monthOf(ms) === month;
}

export function monthlyRevenue(store, year, month) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return fail('invalid_input', 'year and month must be integers, month 1 to 12');
  }
  let invoiced = 0;
  let collected = 0;
  for (const invoice of store.invoices.values()) {
    if (invoice.status !== 'void' && inMonth(invoice.issuedAt, year, month)) invoiced += invoice.total;
  }
  for (const payment of store.payments.values()) {
    if (inMonth(payment.receivedAt, year, month)) collected += payment.amount - payment.refunded;
  }
  return ok({ year, month, invoiced, collected });
}

export function revenueBySegment(store, year) {
  if (!Number.isInteger(year)) return fail('invalid_input', 'year must be an integer');
  const totals = { smb: 0, midmarket: 0, enterprise: 0 };
  for (const invoice of store.invoices.values()) {
    if (invoice.status === 'void' || yearOf(invoice.issuedAt) !== year) continue;
    const segment = getCustomer(store, invoice.customerId).segment ?? 'unassigned';
    totals[segment] = (totals[segment] ?? 0) + invoice.total;
  }
  return ok(totals);
}
