import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { recordPayment } from './payments.js';
import { refundPayment } from './refunds.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function paidInvoice() {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  const { value: invoice } = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 10000 }] }, NOW);
  const { value: payment } = recordPayment(store, { invoiceId: invoice.id, amount: 10000 }, NOW);
  return { store, invoice, payment };
}

test('a refund reopens a paid invoice', () => {
  const { store, invoice, payment } = paidInvoice();
  const refund = refundPayment(store, payment.id, 2500);
  assert.deepEqual(refund.value, { paymentId: payment.id, amount: 2500, refundedTotal: 2500 });
  assert.equal(invoice.paid, 7500);
  assert.equal(invoice.status, 'open');
});

test('cannot refund more than was paid', () => {
  const { store, payment } = paidInvoice();
  const result = refundPayment(store, payment.id, 10001);
  assert.deepEqual(result.error, { code: 'refund_too_large', message: 'at most 10000 can be refunded' });
  assert.equal(payment.refunded, 0);
});

test('an unknown payment is not found', () => {
  const { store } = paidInvoice();
  assert.equal(refundPayment(store, 'pay_404', 100).error.code, 'not_found');
});
