import { DeskError } from '../shared/errors.js';
import { DAY_MS } from '../shared/dates.js';
import { getCustomer } from '../customers/customers.js';
import { amountDue } from '../invoices/balance.js';

export function agingReport(ctx) {
  if (!Number.isFinite(ctx.now)) throw new DeskError('invalid_input', 'now must be a timestamp');
  const buckets = { current: 0, days1to30: 0, days31to60: 0, over60: 0 };
  for (const invoice of ctx.store.invoices.values()) {
    if (invoice.status !== 'open') continue;
    const daysOverdue = Math.floor((ctx.now - invoice.dueAt) / DAY_MS);
    if (daysOverdue <= 0) buckets.current += amountDue(invoice);
    else if (daysOverdue <= 30) buckets.days1to30 += amountDue(invoice);
    else if (daysOverdue <= 60) buckets.days31to60 += amountDue(invoice);
    else buckets.over60 += amountDue(invoice);
  }
  return buckets;
}

export function customerStatement(ctx, customerId) {
  const customer = getCustomer(ctx, customerId);
  const open = [...ctx.store.invoices.values()].filter(
    (invoice) => invoice.customerId === customer.id && invoice.status === 'open',
  );
  return {
    customer: { id: customer.id, name: customer.name },
    invoices: open.map((invoice) => ({ number: invoice.number, balance: amountDue(invoice) })),
    totalDue: open.reduce((sum, invoice) => sum + amountDue(invoice), 0),
  };
}
