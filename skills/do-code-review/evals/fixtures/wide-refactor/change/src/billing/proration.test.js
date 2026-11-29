import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY_MS } from '../shared/time.js';
import { prorationCredit } from './proration.js';

const START = Date.UTC(2026, 3, 1);
const END = START + 30 * DAY_MS;

test('credits the unused part of the period', () => {
  assert.deepEqual(prorationCredit('team', START, END, START + 10 * DAY_MS), { ok: true, value: 6600, error: null });
});

test('a change on the first day credits the whole price', () => {
  assert.equal(prorationCredit('starter', START, END, START).value, 2900);
});

test('a change outside the period is rejected', () => {
  assert.equal(prorationCredit('team', START, END, END).error.code, 'invalid_period');
  assert.equal(prorationCredit('team', END, START, START).error.code, 'invalid_period');
});

test('an unknown plan is rejected', () => {
  assert.equal(prorationCredit('gold', START, END, START).error.code, 'unknown_plan');
});
