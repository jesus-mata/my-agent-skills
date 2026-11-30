import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seatCharge } from '../src/seats.js';

test('the first 10 seats are charged in full', () => {
  assert.equal(seatCharge(900, 10), 9000);
});

test('each seat above 10 costs 20% less', () => {
  assert.equal(seatCharge(900, 12), 10440);
});

test('the seat charge is rounded to the nearest cent', () => {
  assert.equal(seatCharge(999, 11), 10789);
});
