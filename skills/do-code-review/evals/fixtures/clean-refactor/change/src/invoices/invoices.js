import { DeskError } from '../shared/errors.js';
import { DAY_MS, yearOf } from '../shared/dates.js';
import { getActiveCustomer } from '../customers/customers.js';
import { formatInvoiceNumber } from './numbering.js';

const TERMS_DAYS = { net15: 15, net30: 30, net60: 60 };

export function issueInvoice(ctx, input) {
  const customer = getActiveCustomer(ctx, input.customerId);
  const lines = input.lines ?? [];
  if (lines.length === 0) throw new DeskError('invalid_input', 'an invoice needs at least one line');
  if (lines.some((line) => !Number.isInteger(line.amount) || line.amount <= 0)) {
    throw new DeskError('invalid_input', 'line amounts must be positive integer cents');
  }
  const terms = input.terms ?? 'net30';
  if (!(terms in TERMS_DAYS)) throw new DeskError('invalid_input', `unknown terms ${terms}`);
  const year = yearOf(ctx.now);
  const seq = (ctx.store.invoiceCounters.get(year) ?? 0) + 1;
  ctx.store.invoiceCounters.set(year, seq);
  const invoice = {
    id: ctx.store.nextId('inv'), number: formatInvoiceNumber(year, seq), customerId: customer.id, lines,
    total: lines.reduce((sum, line) => sum + line.amount, 0), paid: 0, lateFee: 0, status: 'open',
    issuedAt: ctx.now, dueAt: ctx.now + TERMS_DAYS[terms] * DAY_MS,
  };
  ctx.store.invoices.set(invoice.id, invoice);
  return invoice;
}

export function getInvoice(ctx, id) {
  const invoice = ctx.store.invoices.get(id);
  if (!invoice) throw new DeskError('not_found', `no invoice ${id}`);
  return invoice;
}

export function getOpenInvoice(ctx, id) {
  const invoice = getInvoice(ctx, id);
  if (invoice.status !== 'open') throw new DeskError('not_open', `${invoice.number} is ${invoice.status}`);
  return invoice;
}

export function voidInvoice(ctx, id) {
  const invoice = getInvoice(ctx, id);
  if (invoice.paid > 0) throw new DeskError('has_payments', `${invoice.number} has payments`);
  invoice.status = 'void';
  return invoice;
}
