import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { addContact, primaryContact } from './contacts.js';
import { registerCustomer } from './customers.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function withCustomer() {
  const store = createStore();
  const customer = registerCustomer({ store, now: NOW }, { name: 'Acme', email: 'owner@acme.io' });
  return { store, customer };
}

test('the billing contact is the primary contact', () => {
  const { store, customer } = withCustomer();
  addContact({ store }, customer.id, { email: 'dev@acme.io', role: 'technical' });
  addContact({ store }, customer.id, { email: 'AP@acme.io', role: 'billing' });
  assert.equal(primaryContact({ store }, customer.id).email, 'ap@acme.io');
});

test('falls back to the customer email when there is no contact', () => {
  const { store, customer } = withCustomer();
  assert.deepEqual(primaryContact({ store }, customer.id), { id: null, customerId: customer.id, email: 'owner@acme.io', role: 'owner' });
});

test('rejects an unknown role', () => {
  const { store, customer } = withCustomer();
  assert.throws(() => addContact({ store }, customer.id, { email: 'x@acme.io', role: 'cfo' }), { code: 'invalid_input' });
});

test('a contact needs an existing customer', () => {
  const { store } = withCustomer();
  assert.throws(() => addContact({ store }, 'cus_404', { email: 'x@acme.io' }), { code: 'not_found' });
});
