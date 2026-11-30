import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { registerCustomer } from '../customers/customers.js';
import { cancelSubscription, renewSubscription, startSubscription } from './subscriptions.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);
const APRIL = Date.UTC(2026, 3, 10, 9, 30);

function withCustomer() {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  return { store, customer };
}

test('renewing bills the next period and moves it forward', () => {
  const { store, customer } = withCustomer();
  const { value: subscription } = startSubscription(store, { customerId: customer.id, planId: 'team' }, NOW);
  assert.equal(renewSubscription(store, subscription.id, APRIL).ok, true);
  assert.equal(subscription.periodStart, APRIL);
  assert.equal(subscription.periodEnd, Date.UTC(2026, 4, 10, 9, 30));
  const invoice = store.invoices.get(subscription.invoiceIds[0]);
  assert.equal(invoice.total, 9900);
  assert.equal(invoice.lines[0].description, 'Team plan, 2026-04-10 to 2026-05-10');
});

test('a subscription is not renewed before its period ends', () => {
  const { store, customer } = withCustomer();
  const { value: subscription } = startSubscription(store, { customerId: customer.id, planId: 'team' }, NOW);
  assert.equal(renewSubscription(store, subscription.id, NOW + 1000).error.code, 'not_due');
  assert.equal(subscription.periodStart, NOW);
});

test('a cancelled subscription cannot be renewed', () => {
  const { store, customer } = withCustomer();
  const { value: subscription } = startSubscription(store, { customerId: customer.id, planId: 'starter' }, NOW);
  assert.equal(cancelSubscription(store, subscription.id, NOW).value.status, 'cancelled');
  assert.equal(renewSubscription(store, subscription.id, APRIL).error.code, 'not_active');
});

test('an unknown plan is rejected', () => {
  const { store, customer } = withCustomer();
  const result = startSubscription(store, { customerId: customer.id, planId: 'gold' }, NOW);
  assert.equal(result.error.code, 'unknown_plan');
  assert.equal(store.subscriptions.size, 0);
});
