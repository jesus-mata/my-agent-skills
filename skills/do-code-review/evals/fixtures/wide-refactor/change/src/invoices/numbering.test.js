import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from './invoices.js';
import { findInvoiceByNumber, formatInvoiceNumber, parseInvoiceNumber } from './numbering.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('formats and parses an invoice number', () => {
  assert.equal(formatInvoiceNumber(2026, 7), 'INV-2026-0007');
  assert.deepEqual(parseInvoiceNumber(' inv-2026-0007 '), { ok: true, value: { year: 2026, seq: 7 }, error: null });
});

test('rejects text that is not an invoice number', () => {
  assert.equal(parseInvoiceNumber('2026-7').error.code, 'invalid_input');
});

test('finds an invoice by its number', () => {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  const { value: invoice } = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 100 }] }, NOW);
  assert.equal(findInvoiceByNumber(store, 'inv-2026-0001').value, invoice);
  assert.equal(findInvoiceByNumber(store, 'INV-2026-0002').error.code, 'not_found');
  assert.equal(findInvoiceByNumber(store, 'nope').error.code, 'invalid_input');
});
