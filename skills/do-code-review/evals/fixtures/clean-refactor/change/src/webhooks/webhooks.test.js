import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { dispatchEvent, registerEndpoint } from './webhooks.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('delivers an event to the endpoints subscribed to it', () => {
  const store = createStore();
  const paid = registerEndpoint({ store }, { url: 'https://hooks.acme.io/paid', events: ['invoice.paid'] });
  registerEndpoint({ store }, { url: 'https://hooks.acme.io/subs', events: ['subscription.renewed'] });
  const created = dispatchEvent({ store, now: NOW }, 'invoice.paid', { invoiceId: 'inv_1' });
  assert.deepEqual(created.map((delivery) => delivery.endpointId), [paid.id]);
  assert.equal(store.deliveries.length, 1);
});

test('an endpoint must use https', () => {
  assert.throws(() => registerEndpoint({ store: createStore() }, { url: 'http://hooks.acme.io', events: ['invoice.paid'] }), { code: 'invalid_url' });
});

test('an endpoint must subscribe to known events', () => {
  assert.throws(() => registerEndpoint({ store: createStore() }, { url: 'https://hooks.acme.io', events: ['invoice.lost'] }), { code: 'unknown_event' });
});

test('an unknown event is rejected', () => {
  assert.throws(() => dispatchEvent({ store: createStore(), now: NOW }, 'invoice.lost', {}), { code: 'unknown_event' });
});
