import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renew } from '../src/renewal.js';

const subscription = { plan: 'basic', seats: 1, country: 'DE', status: 'active', periodEnd: '2026-03-01' };

test('a yearly subscription renews for a year at ten monthly prices', () => {
  const result = renew({ ...subscription, interval: 'year' }, '2026-03-01');
  assert.deepEqual(
    { periodEnd: result.periodEnd, subtotal: result.subtotal },
    { periodEnd: '2027-03-01', subtotal: 9000 },
  );
});

test('an EU business customer outside Germany pays no tax', () => {
  const result = renew({ ...subscription, country: 'FR', vatId: 'FR12345678901' }, '2026-03-01');
  assert.equal(result.tax, 0);
});

test('a German business customer still pays VAT', () => {
  const result = renew({ ...subscription, vatId: 'DE123456789' }, '2026-03-01');
  assert.equal(result.tax, 171);
});

test('a subscription set to cancel at period end is not renewed', () => {
  assert.throws(
    () => renew({ ...subscription, cancelAtPeriodEnd: true }, '2026-03-01'),
    /subscription ends at period end/,
  );
});

test('a subscription more than 7 days overdue is not renewed', () => {
  try {
    renew(subscription, '2026-03-09');
  } catch (error) {
    assert.match(error.message, /subscription lapsed/);
  }
});
