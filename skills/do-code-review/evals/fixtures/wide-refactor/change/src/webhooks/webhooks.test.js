import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { dispatchEvent, registerEndpoint } from './webhooks.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('delivers an event to the endpoints subscribed to it', () => {
  const store = createStore();
  const { value: paid } = registerEndpoint(store, { url: 'https://hooks.acme.io/paid', events: ['invoice.paid'] });
  registerEndpoint(store, { url: 'https://hooks.acme.io/subs', events: ['subscription.renewed'] });
  const { value: created } = dispatchEvent(store, 'invoice.paid', { invoiceId: 'inv_1' }, NOW);
  assert.deepEqual(created.map((delivery) => delivery.endpointId), [paid.id]);
  assert.equal(store.deliveries.length, 1);
});

test('an endpoint must use https', () => {
  const store = createStore();
  const result = registerEndpoint(store, { url: 'http://hooks.acme.io', events: ['invoice.paid'] });
  assert.equal(result.error.code, 'invalid_url');
  assert.equal(store.endpoints.size, 0);
});

test('an endpoint must subscribe to known events', () => {
  const result = registerEndpoint(createStore(), { url: 'https://hooks.acme.io', events: ['invoice.lost'] });
  assert.equal(result.error.code, 'unknown_event');
});

test('an unknown event is rejected', () => {
  const store = createStore();
  assert.equal(dispatchEvent(store, 'invoice.lost', {}, NOW).error.code, 'unknown_event');
  assert.equal(store.deliveries.length, 0);
});
