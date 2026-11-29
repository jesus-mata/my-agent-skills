import { fail, ok } from '../shared/result.js';
import { getInvoice } from '../invoices/invoices.js';

export function refundPayment(store, paymentId, amount) {
  const payment = store.payments.get(paymentId);
  if (!payment) return fail('not_found', `no payment ${paymentId}`);
  if (!Number.isInteger(amount) || amount <= 0) {
    return fail('invalid_amount', 'amount must be a positive integer of cents');
  }
  const refundable = payment.amount - payment.refunded;
  if (amount > payment.amount) {
    return fail('refund_too_large', `at most ${refundable} can be refunded`);
  }
  const found = getInvoice(store, payment.invoiceId);
  if (!found.ok) return found;
  const invoice = found.value;
  payment.refunded += amount;
  invoice.paid -= amount;
  if (invoice.status === 'paid') invoice.status = 'open';
  return ok({ paymentId: payment.id, amount, refundedTotal: payment.refunded });
}
