import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { getCustomer, registerCustomer, suspendCustomer } from './customers.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('registers a customer with a lower-cased email', () => {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: ' Acme ', email: 'Ops@Acme.io', segment: 'enterprise' });
  assert.equal(customer.name, 'Acme');
  assert.equal(customer.email, 'ops@acme.io');
  assert.equal(getCustomer({ store }, customer.id), customer);
});

test('rejects a second customer with the same email', () => {
  const store = createStore();
  registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'ops@acme.io' });
  assert.throws(() => registerCustomer({ store, now: NOW }, { name: 'Acme 2', email: 'OPS@acme.io' }), { code: 'duplicate_email' });
});

test('rejects an unknown segment', () => {
  const store = createStore();
  assert.throws(() => registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'a@b.io', segment: 'huge' }), { code: 'invalid_input' });
});

test('suspends an active customer once', () => {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'ops@acme.io' });
  assert.equal(suspendCustomer({ store }, customer.id).status, 'suspended');
  assert.throws(() => suspendCustomer({ store }, customer.id), { code: 'already_suspended' });
});

test('an unknown id is not found', () => {
  assert.throws(() => getCustomer({ store: createStore() }, 'cus_404'), { code: 'not_found' });
});
