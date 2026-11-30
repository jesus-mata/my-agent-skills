# subscription-renewals

Renews a subscription for its next billing period and works out what to charge. All amounts are integer cents, and all dates are ISO calendar dates (`YYYY-MM-DD`) in UTC.

`renew(subscription, today)` in `src/renewal.js` is the only public entry point (see `exports` in `package.json`). The nightly billing job calls it for every subscription whose period has ended. The other modules are internal and are called only through it.

A subscription looks like this:

```js
{ plan: 'pro', seats: 3, country: 'FR', status: 'active', periodEnd: '2026-03-01' }
```

`renew` returns the new period and the charge: `{ periodStart, periodEnd, subtotal, tax, total }`.

## Renewal rules

- A canceled subscription is not renewed: `renew` throws `subscription canceled`.
- A subscription is due on its `periodEnd`. Before that, `renew` throws `not due yet`.
- The new period starts on the old `periodEnd` and lasts one month. When the next month is shorter, it ends on that month's last day: a period ending on 31 January renews until 28 February.
- The subtotal is the plan's monthly price times the number of seats. Plans: `basic` 900, `pro` 2900, `team` 4900.
- Tax is the customer country's VAT rate applied to the subtotal, rounded to the nearest cent. Supported countries: `DE` 19%, `FR` 20%, `NL` 21%, `AT` 20%, `GB` 20%, `US` 0%. Any other country makes `renew` throw `unsupported country`, so the subscription is held for review instead of charged.

Run the tests with `npm test`. There is nothing to install.
