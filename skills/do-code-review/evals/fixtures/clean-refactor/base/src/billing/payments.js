import { DeskError } from '../shared/errors.js';
import { getInvoice } from '../invoices/invoices.js';

function balance(invoice) {
  return invoice.total + invoice.lateFee - invoice.paid;
}

export function recordPayment(store, input, now) {
  const invoice = getInvoice(store, input.invoiceId);
  if (invoice.status !== 'open') throw new DeskError('not_open', `${invoice.number} is ${invoice.status}`);
  if (!Number.isInteger(input.amount) || input.amount <= 0) {
    throw new DeskError('invalid_amount', 'amount must be a positive integer of cents');
  }
  const due = balance(invoice);
  if (input.amount > due) throw new DeskError('overpayment', `${invoice.number} has ${due} left to pay`);
  const payment = { id: store.nextId('pay'), invoiceId: invoice.id, amount: input.amount, refunded: 0, receivedAt: now };
  store.payments.set(payment.id, payment);
  invoice.paid += input.amount;
  if (balance(invoice) === 0) invoice.status = 'paid';
  return payment;
}

export function balanceOf(store, invoiceId) {
  const invoice = getInvoice(store, invoiceId);
  return invoice.status === 'void' ? 0 : balance(invoice);
}
