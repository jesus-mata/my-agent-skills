import { fail, ok } from '../shared/result.js';
import { DAY_MS } from '../shared/time.js';
import { getCustomer } from '../customers/customers.js';

function balance(invoice) {
  return invoice.total + invoice.lateFee - invoice.paid;
}

export function agingReport(store, now) {
  if (!Number.isFinite(now)) return fail('invalid_input', 'now must be a timestamp');
  const buckets = { current: 0, days1to30: 0, days31to60: 0, over60: 0 };
  for (const invoice of store.invoices.values()) {
    if (invoice.status !== 'open') continue;
    const daysOverdue = Math.floor((now - invoice.dueAt) / DAY_MS);
    if (daysOverdue <= 0) buckets.current += balance(invoice);
    else if (daysOverdue <= 30) buckets.days1to30 += balance(invoice);
    else if (daysOverdue <= 60) buckets.days31to60 += balance(invoice);
    else buckets.over60 += balance(invoice);
  }
  return ok(buckets);
}

export function customerStatement(store, customerId) {
  const found = getCustomer(store, customerId);
  if (!found.ok) return found;
  const customer = found.value;
  const open = [...store.invoices.values()].filter(
    (invoice) => invoice.customerId === customer.id && invoice.status === 'open',
  );
  return ok({
    customer: { id: customer.id, name: customer.name },
    invoices: open.map((invoice) => ({ number: invoice.number, balance: balance(invoice) })),
    totalDue: open.reduce((sum, invoice) => sum + balance(invoice), 0),
  });
}
