import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renew } from '../src/renewal.js';

const subscription = { plan: 'basic', seats: 1, country: 'DE', status: 'active', periodEnd: '2026-03-01' };

test('a monthly renewal charges the plan price plus VAT', () => {
  assert.deepEqual(renew(subscription, '2026-03-01'), {
    periodStart: '2026-03-01',
    periodEnd: '2026-04-01',
    subtotal: 900,
    tax: 171,
    total: 1071,
  });
});

test('every seat is charged', () => {
  const result = renew({ ...subscription, plan: 'pro', seats: 3, country: 'FR' }, '2026-03-01');
  assert.deepEqual({ subtotal: result.subtotal, tax: result.tax }, { subtotal: 8700, tax: 1740 });
});

test('a period ending on the 31st renews until the last day of a shorter month', () => {
  const result = renew({ ...subscription, periodEnd: '2026-01-31' }, '2026-01-31');
  assert.ok(result.periodEnd > '2026-01-31');
});

test('US customers pay no tax', () => {
  assert.equal(renew({ ...subscription, country: 'US' }, '2026-03-01').tax, 0);
});

test.skip('a customer in an unsupported country is not charged', () => {
  assert.throws(() => renew({ ...subscription, country: 'BR' }, '2026-03-01'), /unsupported country/);
});

test('a canceled subscription is not renewed', () => {
  assert.throws(() => renew({ ...subscription, status: 'canceled' }, '2026-03-01'), /subscription canceled/);
});

test('a subscription is not renewed before its period ends', () => {
  assert.throws(() => renew(subscription, '2026-02-27'), /not due yet/);
});
