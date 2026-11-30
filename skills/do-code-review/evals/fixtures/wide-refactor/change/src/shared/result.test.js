import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fail, ok } from './result.js';

test('ok wraps a value', () => {
  assert.deepEqual(ok(42), { ok: true, value: 42, error: null });
});

test('ok keeps a falsy value', () => {
  assert.deepEqual(ok(0), { ok: true, value: 0, error: null });
});

test('fail carries a code and a message', () => {
  assert.deepEqual(fail('not_found', 'no customer cus_1'), {
    ok: false,
    value: null,
    error: { code: 'not_found', message: 'no customer cus_1' },
  });
});
