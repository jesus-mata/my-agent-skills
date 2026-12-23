import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { DAY_MS } from '../shared/dates.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice } from '../invoices/invoices.js';
import { recordPayment } from '../billing/payments.js';
import { agingReport, customerStatement } from './aging.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function withInvoices() {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'ops@acme.io' });
  const first = issueInvoice({ store, now: NOW }, { customerId: customer.id, lines: [{ amount: 1000 }], terms: 'net15' });
  issueInvoice({ store, now: NOW }, { customerId: customer.id, lines: [{ amount: 2000 }], terms: 'net60' });
  recordPayment({ store, now: NOW }, { invoiceId: first.id, amount: 400 });
  return { store, customer };
}

test('buckets open balances by days overdue', () => {
  const { store } = withInvoices();
  assert.deepEqual(agingReport({ store, now: NOW + 50 * DAY_MS }), { current: 2000, days1to30: 0, days31to60: 600, over60: 0 });
});

test('rejects a missing timestamp', () => {
  assert.throws(() => agingReport({ store: createStore(), now: undefined }), { code: 'invalid_input' });
});

test('a statement lists what the customer owes', () => {
  const { store, customer } = withInvoices();
  assert.deepEqual(customerStatement({ store }, customer.id), {
    customer: { id: customer.id, name: 'Acme' },
    invoices: [{ number: 'INV-2026-0001', balance: 600 }, { number: 'INV-2026-0002', balance: 2000 }],
    totalDue: 2600,
  });
});
