import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createStore } from '../shared/store.js';
import { markSent, queueEmail } from './email.js';

const NOW = Date.UTC(2026, 2, 10, 9, 30);

test('queues an email and marks it sent', () => {
  const store = createStore();
  const email = queueEmail({ store, now: NOW }, { to: 'ap@acme.io', subject: 'Hello' });
  assert.equal(store.outbox.length, 1);
  assert.equal(markSent({ store, now: NOW + 5000 }, email.id).status, 'sent');
  assert.equal(email.sentAt, NOW + 5000);
});

test('an email is sent once', () => {
  const store = createStore();
  const email = queueEmail({ store, now: NOW }, { to: 'ap@acme.io', subject: 'Hello' });
  markSent({ store, now: NOW }, email.id);
  assert.throws(() => markSent({ store, now: NOW }, email.id), { code: 'already_sent' });
});

test('rejects a recipient that is not an address', () => {
  const store = createStore();
  assert.throws(() => queueEmail({ store, now: NOW }, { to: 'ap@localhost', subject: 'Hello' }), { code: 'invalid_recipient' });
  assert.equal(store.outbox.length, 0);
});

test('an unknown email is not found', () => {
  assert.throws(() => markSent({ store: createStore(), now: NOW }, 'msg_404'), { code: 'not_found' });
});
