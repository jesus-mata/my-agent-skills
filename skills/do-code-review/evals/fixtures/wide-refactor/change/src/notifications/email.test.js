import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { markSent, queueEmail } from './email.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('queues an email and marks it sent', () => {
  const store = createStore();
  const { value: email } = queueEmail(store, { to: 'ap@acme.io', subject: 'Hello' }, NOW);
  assert.equal(store.outbox.length, 1);
  assert.equal(markSent(store, email.id, NOW + 5000).value.status, 'sent');
  assert.equal(email.sentAt, NOW + 5000);
});

test('an email is sent once', () => {
  const store = createStore();
  const { value: email } = queueEmail(store, { to: 'ap@acme.io', subject: 'Hello' }, NOW);
  markSent(store, email.id, NOW);
  assert.equal(markSent(store, email.id, NOW).error.code, 'already_sent');
});

test('rejects a recipient that is not an address', () => {
  const store = createStore();
  const result = queueEmail(store, { to: 'ap@localhost', subject: 'Hello' }, NOW);
  assert.deepEqual(result.error, { code: 'invalid_recipient', message: 'cannot send to ap@localhost' });
  assert.equal(store.outbox.length, 0);
});

test('an unknown email is not found', () => {
  assert.equal(markSent(createStore(), 'msg_404', NOW).error.code, 'not_found');
});
