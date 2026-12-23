import assert from 'node:assert/strict';
import { test } from 'node:test';
import { amountDue } from './balance.js';

test('adds the late fee and takes off what was paid', () => {
  assert.equal(amountDue({ total: 10000, lateFee: 300, paid: 4000 }), 6300);
});
