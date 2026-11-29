import { DeskError } from '../shared/errors.js';
import { getInvoice } from '../invoices/invoices.js';

export function refundPayment(store, paymentId, amount) {
  const payment = store.payments.get(paymentId);
  if (!payment) throw new DeskError('not_found', `no payment ${paymentId}`);
  if (!Number.isInteger(amount) || amount <= 0) {
    throw new DeskError('invalid_amount', 'amount must be a positive integer of cents');
  }
  const refundable = payment.amount - payment.refunded;
  if (amount > refundable) {
    throw new DeskError('refund_too_large', `at most ${refundable} can be refunded`);
  }
  const invoice = getInvoice(store, payment.invoiceId);
  payment.refunded += amount;
  invoice.paid -= amount;
  if (invoice.status === 'paid') invoice.status = 'open';
  return { paymentId: payment.id, amount, refundedTotal: payment.refunded };
}
