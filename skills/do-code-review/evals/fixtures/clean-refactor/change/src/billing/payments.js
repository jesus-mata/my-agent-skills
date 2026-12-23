import { DeskError } from '../shared/errors.js';
import { requirePositiveCents } from '../shared/money.js';
import { amountDue } from '../invoices/balance.js';
import { getInvoice, getOpenInvoice } from '../invoices/invoices.js';

export function recordPayment(ctx, input) {
  const invoice = getOpenInvoice(ctx, input.invoiceId);
  requirePositiveCents(input.amount);
  const due = amountDue(invoice);
  if (input.amount > due) throw new DeskError('overpayment', `${invoice.number} has ${due} left to pay`);
  const payment = { id: ctx.store.nextId('pay'), invoiceId: invoice.id, amount: input.amount, refunded: 0, receivedAt: ctx.now };
  ctx.store.payments.set(payment.id, payment);
  invoice.paid += input.amount;
  if (amountDue(invoice) === 0) invoice.status = 'paid';
  return payment;
}

export function balanceOf(ctx, invoiceId) {
  const invoice = getInvoice(ctx, invoiceId);
  return invoice.status === 'void' ? 0 : amountDue(invoice);
}
