import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { balanceOf, recordPayment } from './payments.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function openInvoice() {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  const { value: invoice } = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 10000 }] }, NOW);
  return { store, invoice };
}

test('a partial payment leaves the invoice open', () => {
  const { store, invoice } = openInvoice();
  assert.equal(recordPayment(store, { invoiceId: invoice.id, amount: 4000 }, NOW).value.amount, 4000);
  assert.deepEqual(balanceOf(store, invoice.id), { ok: true, value: 6000, error: null });
  assert.equal(invoice.status, 'open');
});

test('paying the balance closes the invoice', () => {
  const { store, invoice } = openInvoice();
  recordPayment(store, { invoiceId: invoice.id, amount: 4000 }, NOW);
  recordPayment(store, { invoiceId: invoice.id, amount: 6000 }, NOW);
  assert.equal(invoice.status, 'paid');
  assert.equal(recordPayment(store, { invoiceId: invoice.id, amount: 1 }, NOW).error.code, 'not_open');
});

test('a payment larger than the balance is rejected', () => {
  const { store, invoice } = openInvoice();
  const result = recordPayment(store, { invoiceId: invoice.id, amount: 10001 }, NOW);
  assert.equal(result.error.code, 'overpayment');
  assert.equal(invoice.paid, 0);
  assert.equal(store.payments.size, 0);
});

test('an amount must be positive cents', () => {
  const { store, invoice } = openInvoice();
  assert.equal(recordPayment(store, { invoiceId: invoice.id, amount: 12.5 }, NOW).error.code, 'invalid_amount');
});
