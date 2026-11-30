import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { DAY_MS } from '../shared/time.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice, voidInvoice } from './invoices.js';
import { applyLateFee, lateFeeFor } from './late-fees.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function openInvoice() {
  const store = createStore();
  const customer = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  const invoice = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 100000 }] }, NOW);
  return { store, invoice };
}

test('no fee inside the grace period', () => {
  const { invoice } = openInvoice();
  assert.equal(lateFeeFor(invoice, invoice.dueAt + 3 * DAY_MS), 0);
});

test('charges a daily fee on the balance once the grace period is over', () => {
  const { store, invoice } = openInvoice();
  assert.equal(applyLateFee(store, invoice.id, invoice.dueAt + 10 * DAY_MS).lateFee, 1000);
});

test('the fee is capped at a tenth of the balance', () => {
  const { invoice } = openInvoice();
  assert.equal(lateFeeFor(invoice, invoice.dueAt + 400 * DAY_MS), 10000);
});

test('a void invoice takes no fee', () => {
  const { store, invoice } = openInvoice();
  voidInvoice(store, invoice.id);
  assert.throws(() => applyLateFee(store, invoice.id, invoice.dueAt + 10 * DAY_MS), { code: 'not_open' });
});
