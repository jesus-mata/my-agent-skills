import { fail, ok } from '../shared/result.js';
import { DAY_MS, yearOf } from '../shared/time.js';
import { getCustomer } from '../customers/customers.js';
import { formatInvoiceNumber } from './numbering.js';

const TERMS_DAYS = { net15: 15, net30: 30, net60: 60 };

export function issueInvoice(store, input, now) {
  const found = getCustomer(store, input.customerId);
  if (!found.ok) return found;
  const customer = found.value;
  if (customer.status !== 'active') return fail('customer_suspended', `${customer.id} is suspended`);
  const lines = input.lines ?? [];
  if (lines.length === 0) return fail('invalid_input', 'an invoice needs at least one line');
  if (lines.some((line) => !Number.isInteger(line.amount) || line.amount <= 0)) {
    return fail('invalid_input', 'line amounts must be positive integer cents');
  }
  const terms = input.terms ?? 'net30';
  if (!(terms in TERMS_DAYS)) return fail('invalid_input', `unknown terms ${terms}`);
  const year = yearOf(now);
  const seq = (store.invoiceCounters.get(year) ?? 0) + 1;
  store.invoiceCounters.set(year, seq);
  const invoice = {
    id: store.nextId('inv'), number: formatInvoiceNumber(year, seq), customerId: customer.id, lines,
    total: lines.reduce((sum, line) => sum + line.amount, 0), paid: 0, lateFee: 0, status: 'open',
    issuedAt: now, dueAt: now + TERMS_DAYS[terms] * DAY_MS,
  };
  store.invoices.set(invoice.id, invoice);
  return ok(invoice);
}

export function getInvoice(store, id) {
  const invoice = store.invoices.get(id);
  if (!invoice) return fail('not_found', `no invoice ${id}`);
  return ok(invoice);
}

export function voidInvoice(store, id) {
  const found = getInvoice(store, id);
  if (!found.ok) return found;
  const invoice = found.value;
  if (invoice.paid > 0) return fail('has_payments', `${invoice.number} has payments`);
  invoice.status = 'void';
  return ok(invoice);
}
