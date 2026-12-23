import assert from 'node:assert/strict';
import { test } from 'node:test';
import { annualPrice, findPlan } from './plans.js';

test('finds a plan by id', () => {
  assert.equal(findPlan('team').monthlyPrice, 9900);
});

test('an unknown plan is rejected', () => {
  assert.throws(() => findPlan('enterprise'), { code: 'unknown_plan' });
});

test('an annual plan costs ten months', () => {
  assert.equal(annualPrice('starter'), 29000);
  assert.equal(annualPrice('business'), 299000);
});

test('the annual price of an unknown plan is rejected', () => {
  assert.throws(() => annualPrice('gold'), { code: 'unknown_plan' });
});
