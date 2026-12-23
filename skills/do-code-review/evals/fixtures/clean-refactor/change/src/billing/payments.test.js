import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { balanceOf, recordPayment } from './payments.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function openInvoice() {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'ops@acme.io' });
  const invoice = issueInvoice({ store, now: NOW }, { customerId: customer.id, lines: [{ amount: 10000 }] });
  return { store, invoice };
}

test('a partial payment leaves the invoice open', () => {
  const { store, invoice } = openInvoice();
  recordPayment({ store, now: NOW }, { invoiceId: invoice.id, amount: 4000 });
  assert.equal(balanceOf({ store }, invoice.id), 6000);
  assert.equal(invoice.status, 'open');
});

test('paying the balance closes the invoice', () => {
  const { store, invoice } = openInvoice();
  recordPayment({ store, now: NOW }, { invoiceId: invoice.id, amount: 4000 });
  recordPayment({ store, now: NOW }, { invoiceId: invoice.id, amount: 6000 });
  assert.equal(invoice.status, 'paid');
  assert.throws(() => recordPayment({ store, now: NOW }, { invoiceId: invoice.id, amount: 1 }), { code: 'not_open' });
});

test('a payment larger than the balance is rejected', () => {
  const { store, invoice } = openInvoice();
  assert.throws(() => recordPayment({ store, now: NOW }, { invoiceId: invoice.id, amount: 10001 }), { code: 'overpayment' });
  assert.equal(invoice.paid, 0);
});

test('an amount must be positive cents', () => {
  const { store, invoice } = openInvoice();
  assert.throws(() => recordPayment({ store, now: NOW }, { invoiceId: invoice.id, amount: 12.5 }), { code: 'invalid_amount' });
});
