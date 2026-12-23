import assert from 'node:assert/strict';
import { test } from 'node:test';
import { requirePositiveCents } from './money.js';

test('accepts positive integer cents', () => {
  assert.doesNotThrow(() => requirePositiveCents(1));
});

test('rejects zero, negative, fractional and missing amounts', () => {
  for (const amount of [0, -5, 12.5, '100', undefined]) {
    assert.throws(() => requirePositiveCents(amount), { code: 'invalid_amount' });
  }
});
