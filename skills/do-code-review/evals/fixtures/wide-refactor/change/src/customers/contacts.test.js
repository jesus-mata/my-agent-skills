import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { addContact, primaryContact } from './contacts.js';
import { registerCustomer } from './customers.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

function withCustomer() {
  const store = createStore();
  const { value: customer } = registerCustomer(store, { name: 'Acme', email: 'owner@acme.io' }, NOW);
  return { store, customer };
}

test('the billing contact is the primary contact', () => {
  const { store, customer } = withCustomer();
  addContact(store, customer.id, { email: 'dev@acme.io', role: 'technical' });
  addContact(store, customer.id, { email: 'AP@acme.io', role: 'billing' });
  assert.equal(primaryContact(store, customer.id).value.email, 'ap@acme.io');
});

test('falls back to the customer email when there is no contact', () => {
  const { store, customer } = withCustomer();
  assert.deepEqual(primaryContact(store, customer.id).value, { id: null, customerId: customer.id, email: 'owner@acme.io', role: 'owner' });
});

test('rejects an unknown role', () => {
  const { store, customer } = withCustomer();
  const result = addContact(store, customer.id, { email: 'x@acme.io', role: 'cfo' });
  assert.equal(result.error.code, 'invalid_input');
  assert.equal(store.contacts.size, 0);
});

test('a contact needs an existing customer', () => {
  const { store } = withCustomer();
  assert.equal(addContact(store, 'cus_404', { email: 'x@acme.io' }).error.code, 'not_found');
  assert.equal(primaryContact(store, 'cus_404').error.code, 'not_found');
});
