import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DAY_MS } from '../shared/dates.js';
import { prorationCredit } from './proration.js';

const START = Date.UTC(2026, 3, 1);
const END = START + 30 * DAY_MS;

test('credits the unused part of the period', () => {
  assert.equal(prorationCredit('team', START, END, START + 10 * DAY_MS), 6600);
});

test('a change on the first day credits the whole price', () => {
  assert.equal(prorationCredit('starter', START, END, START), 2900);
});

test('a change outside the period is rejected', () => {
  assert.throws(() => prorationCredit('team', START, END, END), { code: 'invalid_period' });
  assert.throws(() => prorationCredit('team', END, START, START), { code: 'invalid_period' });
});

test('an unknown plan is rejected', () => {
  assert.throws(() => prorationCredit('gold', START, END, START), { code: 'unknown_plan' });
});
