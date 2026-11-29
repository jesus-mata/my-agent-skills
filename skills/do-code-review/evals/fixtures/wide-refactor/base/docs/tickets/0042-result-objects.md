# 42: Return result objects instead of throwing

## Why

Every caller of billing-desk wraps each call in `try`/`catch` to tell an expected failure, such as an unknown customer or an overpayment, from a real crash. The nightly reminder job is the worst case: one bad contact address throws, and every overdue invoice after it goes without a reminder.

## What to build

Expected failures become values. Each public function returns a result object, `{ ok: true, value, error: null }` when it succeeds and `{ ok: false, value: null, error: { code, message } }` when it fails, and callers inside the service check `ok` before they use `value`. Add `ok(value)` and `fail(code, message)` helpers in `src/shared/result.js` and use them everywhere. Update the tests to assert on results.

## Acceptance criteria

- [ ] Every function exported from `src/index.js` that could throw a `DeskError` returns a result object instead: `{ ok: true, value, error: null }` on success and `{ ok: false, value: null, error: { code, message } }` on failure.
- [ ] A failure keeps the code its `DeskError` carried, so `error.code` is the code callers used to catch.
- [ ] `sendOverdueReminders` carries on past an invoice whose reminder fails, and its value is `{ sent, failed }`, where `failed` lists `{ invoiceId, error }` for each reminder that failed.
- [ ] `DeskError` is removed, and `src/index.js` exports `ok` and `fail` in its place.

## Out of scope

Changing what any function computes on success.
