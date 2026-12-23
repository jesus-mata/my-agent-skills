# 51: Pass a call context, and share the repeated checks

## Why

Half of the functions take the current time as their last argument and half do not, so callers keep passing it in the wrong place. The same three checks and the same balance formula are also copied between modules.

## What to build

Every public function that takes the store takes a context, `{ store, now }`, as its first argument instead, and no longer takes the time as its last argument. A caller makes a new context for each request. The repeated checks and the balance formula move to one place each.

This breaks every caller on purpose, so it ships as version 2.0.0. The only caller outside this repository, the admin app, moves to the new signatures in its own release.

## Acceptance criteria

- [ ] Every function exported from `src/index.js` that took the store takes `{ store, now }` as its first argument, and none of them takes the time separately.
- [ ] `findPlan`, `annualPrice`, `parseInvoiceNumber` and `prorationCredit`, which never took the store, keep their signatures.
- [ ] The open-invoice check lives only in `getOpenInvoice`, the active-customer check only in `getActiveCustomer`, the payment and refund amount check only in `requirePositiveCents`, and the balance formula, late fee included, only in `amountDue`.
- [ ] `src/shared/time.js` is renamed to `src/shared/dates.js`.
- [ ] Every function returns the same values and throws the same `DeskError` codes as before.
- [ ] The version is 2.0.0.

## Out of scope

Any change in behaviour, including to how late fees are worked out.
