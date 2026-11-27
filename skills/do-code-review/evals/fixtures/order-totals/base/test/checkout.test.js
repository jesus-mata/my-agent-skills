import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkout } from '../src/checkout.js';

test('a small order pays shipping and tax', () => {
  const result = checkout({ items: [{ price: 1000, qty: 1 }] });
  assert.deepEqual(
    { shipping: result.shipping, tax: result.tax, total: result.total },
    { shipping: 500, tax: 80, total: 1580 },
  );
});

test('an order of 5000 ships free', () => {
  assert.equal(checkout({ items: [{ price: 2500, qty: 2 }] }).shipping, 0);
});

test('an empty order is rejected', () => {
  assert.throws(() => checkout({ items: [] }), /empty order/);
});
