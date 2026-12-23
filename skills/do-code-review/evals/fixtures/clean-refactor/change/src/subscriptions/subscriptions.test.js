import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { cancelSubscription, renewSubscription, startSubscription } from './subscriptions.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);
const APRIL = Date.UTC(2026, 3, 10, 9, 30);

function withCustomer() {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'ops@acme.io' });
  return { store, customer };
}

test('renewing bills the next period and moves it forward', () => {
  const { store, customer } = withCustomer();
  const subscription = startSubscription({ store, now: NOW }, { customerId: customer.id, planId: 'team' });
  renewSubscription({ store, now: APRIL }, subscription.id);
  assert.equal(subscription.periodStart, APRIL);
  assert.equal(subscription.periodEnd, Date.UTC(2026, 4, 10, 9, 30));
  const invoice = store.invoices.get(subscription.invoiceIds[0]);
  assert.equal(invoice.total, 9900);
  assert.equal(invoice.lines[0].description, 'Team plan, 2026-04-10 to 2026-05-10');
});

test('a subscription is not renewed before its period ends', () => {
  const { store, customer } = withCustomer();
  const subscription = startSubscription({ store, now: NOW }, { customerId: customer.id, planId: 'team' });
  assert.throws(() => renewSubscription({ store, now: NOW + 1000 }, subscription.id), { code: 'not_due' });
});

test('a cancelled subscription cannot be renewed', () => {
  const { store, customer } = withCustomer();
  const subscription = startSubscription({ store, now: NOW }, { customerId: customer.id, planId: 'starter' });
  cancelSubscription({ store, now: NOW }, subscription.id);
  assert.equal(subscription.status, 'cancelled');
  assert.throws(() => renewSubscription({ store, now: APRIL }, subscription.id), { code: 'not_active' });
});

test('an unknown plan is rejected', () => {
  const { store, customer } = withCustomer();
  assert.throws(() => startSubscription({ store, now: NOW }, { customerId: customer.id, planId: 'gold' }), { code: 'unknown_plan' });
});
