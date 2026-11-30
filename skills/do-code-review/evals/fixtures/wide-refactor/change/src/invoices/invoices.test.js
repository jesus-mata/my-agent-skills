import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer, suspendCustomer } from '../customers/customers.js';
import { getInvoice, issueInvoice, voidInvoice } from './invoices.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);
const LINES = [{ description: 'Setup', amount: 15000 }, { description: 'Training', amount: 5000 }];

function withCustomer() {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  return { store, customer };
}

test('issues a numbered invoice due on its terms', () => {
  const { store, customer } = withCustomer();
  const { value: invoice } = issueInvoice(store, { customerId: customer.id, lines: LINES, terms: 'net15' }, NOW);
  assert.equal(invoice.number, 'INV-2026-0001');
  assert.equal(invoice.total, 20000);
  assert.equal(invoice.dueAt, Date.UTC(2026, 2, 25, 9, 30));
  assert.equal(getInvoice(store, invoice.id).value, invoice);
});

test('a suspended customer cannot be invoiced', () => {
  const { store, customer } = withCustomer();
  suspendCustomer(store, customer.id);
  const result = issueInvoice(store, { customerId: customer.id, lines: LINES }, NOW);
  assert.equal(result.error.code, 'customer_suspended');
  assert.equal(store.invoices.size, 0);
});

test('an invoice needs lines with positive amounts', () => {
  const { store, customer } = withCustomer();
  assert.equal(issueInvoice(store, { customerId: customer.id, lines: [] }, NOW).error.code, 'invalid_input');
  assert.equal(issueInvoice(store, { customerId: customer.id, lines: [{ amount: -5 }] }, NOW).error.code, 'invalid_input');
});

test('an unpaid invoice can be voided', () => {
  const { store, customer } = withCustomer();
  const { value: invoice } = issueInvoice(store, { customerId: customer.id, lines: LINES }, NOW);
  assert.equal(voidInvoice(store, invoice.id).value.status, 'void');
  assert.equal(voidInvoice(store, 'inv_404').error.code, 'not_found');
});
