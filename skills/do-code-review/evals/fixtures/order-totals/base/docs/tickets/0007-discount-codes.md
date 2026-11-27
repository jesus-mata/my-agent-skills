# 7: Discount codes at checkout

## What to build

Customers can enter a discount code at checkout. `checkout(order)` accepts an optional `order.code`. Two codes exist: `SAVE10` takes 10% off and `SAVE25` takes 25% off.

## Acceptance criteria

- [ ] A valid code takes its percentage off the subtotal, rounded to the nearest cent, and tax is calculated on the discounted subtotal.
- [ ] Shipping is free only when the discounted subtotal is 5000 or more.
- [ ] Codes match case-insensitively: `save10` works like `SAVE10`.
- [ ] An unknown code makes `checkout` throw `unknown discount code`.
- [ ] The result reports the amount taken off as `discount`, in cents.

## Out of scope

Any code other than `SAVE10` and `SAVE25`.
