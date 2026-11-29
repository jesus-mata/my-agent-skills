import { fail, ok } from '../shared/result.js';
import { getInvoice } from '../invoices/invoices.js';

function balance(invoice) {
  return invoice.total + invoice.lateFee - invoice.paid;
}

export function recordPayment(store, input, now) {
  const found = getInvoice(store, input.invoiceId);
  if (!found.ok) return found;
  const invoice = found.value;
  if (invoice.status !== 'open') return fail('not_open', `${invoice.number} is ${invoice.status}`);
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    return fail('invalid_amount', 'amount must be a positive integer of cents');
  }
  const due = balance(invoice);
  if (input.amount > due) return fail('overpayment', `${invoice.number} has ${due} left to pay`);
  const payment = { id: store.nextId('pay'), invoiceId: invoice.id, amount: input.amount, refunded: 0, receivedAt: now };
  store.payments.set(payment.id, payment);
  invoice.paid += input.amount;
  if (balance(invoice) === 0) invoice.status = 'paid';
  return ok(payment);
}

export function balanceOf(store, invoiceId) {
  const found = getInvoice(store, invoiceId);
  if (!found.ok) return found;
  return ok(found.value.status === 'void' ? 0 : balance(found.value));
}
