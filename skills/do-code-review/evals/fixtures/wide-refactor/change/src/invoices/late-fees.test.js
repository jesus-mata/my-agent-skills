import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { DAY_MS } from '../shared/time.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice, voidInvoice } from './invoices.js';
import { applyLateFee } from './late-fees.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function openInvoice() {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  const { value: invoice } = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 100000 }] }, NOW);
  return { store, invoice };
}

test('no fee inside the grace period', () => {
  const { store, invoice } = openInvoice();
  assert.equal(applyLateFee(store, invoice.id, invoice.dueAt + 3 * DAY_MS).value.lateFee, 0);
});

test('charges a daily fee on the balance once the grace period is over', () => {
  const { store, invoice } = openInvoice();
  assert.equal(applyLateFee(store, invoice.id, invoice.dueAt + 10 * DAY_MS).value.lateFee, 1000);
});

test('the fee is capped at a tenth of the balance', () => {
  const { store, invoice } = openInvoice();
  assert.equal(applyLateFee(store, invoice.id, invoice.dueAt + 400 * DAY_MS).value.lateFee, 10000);
});

test('a void invoice takes no fee', () => {
  const { store, invoice } = openInvoice();
  voidInvoice(store, invoice.id);
  const result = applyLateFee(store, invoice.id, invoice.dueAt + 10 * DAY_MS);
  assert.equal(result.error.code, 'not_open');
  assert.equal(invoice.lateFee, 0);
});
