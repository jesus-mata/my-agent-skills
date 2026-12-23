import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from './invoices.js';
import { findInvoiceByNumber, formatInvoiceNumber, parseInvoiceNumber } from './numbering.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('formats and parses an invoice number', () => {
  assert.equal(formatInvoiceNumber(2026, 7), 'INV-2026-0007');
  assert.deepEqual(parseInvoiceNumber(' inv-2026-0007 '), { year: 2026, seq: 7 });
});

test('rejects text that is not an invoice number', () => {
  assert.throws(() => parseInvoiceNumber('2026-7'), { code: 'invalid_input' });
});

test('finds an invoice by its number', () => {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'ops@acme.io' });
  const invoice = issueInvoice({ store, now: NOW }, { customerId: customer.id, lines: [{ amount: 100 }] });
  assert.equal(findInvoiceByNumber({ store }, 'inv-2026-0001'), invoice);
  assert.throws(() => findInvoiceByNumber({ store }, 'INV-2026-0002'), { code: 'not_found' });
});
