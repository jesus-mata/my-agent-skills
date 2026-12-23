import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { issueInvoice, voidInvoice } from '../invoices/invoices.js';
import { recordPayment } from '../billing/payments.js';
import { refundPayment } from '../billing/refunds.js';
import { monthlyRevenue, revenueBySegment } from './revenue.js';

const MARCH = Date.UTC(2026, 2, 10, 9, 30);
const APRIL = Date.UTC(2026, 3, 2, 12, 0);

test('reports what was invoiced and collected in a month', () => {
  const store = createStore();
  const customer = registerCustomer({ store, now: MARCH }, { name: 'Acme', email: 'ops@acme.io' });
  const kept = issueInvoice({ store, now: MARCH }, { customerId: customer.id, lines: [{ amount: 8000 }] });
  const voided = issueInvoice({ store, now: MARCH }, { customerId: customer.id, lines: [{ amount: 3000 }] });
  voidInvoice({ store }, voided.id);
  const payment = recordPayment({ store, now: APRIL }, { invoiceId: kept.id, amount: 8000 });
  refundPayment({ store }, payment.id, 1000);
  assert.deepEqual(monthlyRevenue({ store }, 2026, 3), { year: 2026, month: 3, invoiced: 8000, collected: 0 });
  assert.deepEqual(monthlyRevenue({ store }, 2026, 4), { year: 2026, month: 4, invoiced: 0, collected: 7000 });
});

test('rejects a month outside 1 to 12', () => {
  assert.throws(() => monthlyRevenue({ store: createStore() }, 2026, 13), { code: 'invalid_input' });
});

test('rejects a year that is not an integer', () => {
  assert.throws(() => revenueBySegment({ store: createStore() }, '2026'), { code: 'invalid_input' });
});
