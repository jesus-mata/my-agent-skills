import assert from 'node:assert/strict';
import { test } from 'node:test';
import { annualPrice, findPlan } from './plans.js';

test('finds a plan by id', () => {
  assert.equal(findPlan('team').value.monthlyPrice, 9900);
});

test('an unknown plan is rejected', () => {
  assert.deepEqual(findPlan('enterprise'), { ok: false, value: null, error: { code: 'unknown_plan', message: 'no plan enterprise' } });
});

test('an annual plan costs ten months', () => {
  assert.deepEqual(annualPrice('starter'), { ok: true, value: 29000, error: null });
  assert.equal(annualPrice('business').value, 299000);
});

test('the annual price of an unknown plan is rejected', () => {
  assert.equal(annualPrice('gold').error.code, 'unknown_plan');
});
