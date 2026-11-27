import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkout } from '../src/checkout.js';

test('SAVE10 takes 10% off before tax', () => {
  const result = checkout({ items: [{ price: 2000, qty: 1 }], code: 'SAVE10' });
  assert.deepEqual(
    { discount: result.discount, shipping: result.shipping, tax: result.tax, total: result.total },
    { discount: 200, shipping: 500, tax: 144, total: 2444 },
  );
});

test('SAVE25 on a large order still ships free', () => {
  const result = checkout({ items: [{ price: 10000, qty: 1 }], code: 'SAVE25' });
  assert.equal(result.discount, 2500);
  assert.equal(result.shipping, 0);
});

test('an unknown code is rejected', () => {
  assert.throws(() => checkout({ items: [{ price: 2000, qty: 1 }], code: 'BOGUS' }), /unknown discount code/);
});
