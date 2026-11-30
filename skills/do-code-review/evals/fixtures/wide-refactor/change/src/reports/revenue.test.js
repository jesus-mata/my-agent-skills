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
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, MARCH);
  const { value: kept } = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 8000 }] }, MARCH);
  const { value: voided } = issueInvoice(store, { customerId: customer.id, lines: [{ amount: 3000 }] }, MARCH);
  voidInvoice(store, voided.id);
  const { value: payment } = recordPayment(store, { invoiceId: kept.id, amount: 8000 }, APRIL);
  refundPayment(store, payment.id, 1000);
  assert.deepEqual(monthlyRevenue(store, 2026, 3).value, { year: 2026, month: 3, invoiced: 8000, collected: 0 });
  assert.deepEqual(monthlyRevenue(store, 2026, 4).value, { year: 2026, month: 4, invoiced: 0, collected: 7000 });
});

test('rejects a month outside 1 to 12', () => {
  assert.equal(monthlyRevenue(createStore(), 2026, 13).error.code, 'invalid_input');
});

test('rejects a year that is not an integer', () => {
  const result = revenueBySegment(createStore(), '2026');
  assert.deepEqual(result, { ok: false, value: null, error: { code: 'invalid_input', message: 'year must be an integer' } });
});
