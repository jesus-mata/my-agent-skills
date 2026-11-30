import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { getCustomer, registerCustomer, suspendCustomer } from './customers.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('registers a customer with a lower-cased email', () => {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: ' Acme ', email: 'Ops@Acme.io', segment: 'enterprise' }, NOW);
  assert.equal(customer.name, 'Acme');
  assert.equal(customer.email, 'ops@acme.io');
  assert.deepEqual(getCustomer(store, customer.id), { ok: true, value: customer, error: null });
});

test('rejects a second customer with the same email', () => {
  const store = createStore();
  registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  const result = registerCustomer(store, { name: 'Acme 2', email: 'OPS@acme.io' }, NOW);
  assert.equal(result.ok, false);
  assert.equal(result.error.code, 'duplicate_email');
  assert.equal(store.customers.size, 1);
});

test('rejects an unknown segment', () => {
  const store = createStore();
  const result = registerCustomer(store, { name: 'Acme', email: 'a@b.io', segment: 'huge' }, NOW);
  assert.equal(result.error.code, 'invalid_input');
});

test('suspends an active customer once', () => {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'ops@acme.io' }, NOW);
  assert.equal(suspendCustomer(store, customer.id).value.status, 'suspended');
  assert.equal(suspendCustomer(store, customer.id).error.code, 'already_suspended');
});

test('an unknown id is not found', () => {
  const result = getCustomer(createStore(), 'cus_404');
  assert.deepEqual(result, { ok: false, value: null, error: { code: 'not_found', message: 'no customer cus_404' } });
});
