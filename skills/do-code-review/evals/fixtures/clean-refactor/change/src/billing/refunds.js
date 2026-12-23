import { DeskError } from '../shared/errors.js';
import { requirePositiveCents } from '../shared/money.js';
import { getInvoice } from '../invoices/invoices.js';

export function refundPayment(ctx, paymentId, amount) {
  const payment = ctx.store.payments.get(paymentId);
  if (!payment) throw new DeskError('not_found', `no payment ${paymentId}`);
  requirePositiveCents(amount);
  const refundable = payment.amount - payment.refunded;
  if (amount > refundable) {
    throw new DeskError('refund_too_large', `at most ${refundable} can be refunded`);
  }
  const invoice = getInvoice(ctx, payment.invoiceId);
  payment.refunded += amount;
  invoice.paid -= amount;
  if (invoice.status === 'paid') invoice.status = 'open';
  return { paymentId: payment.id, amount, refundedTotal: payment.refunded };
}
