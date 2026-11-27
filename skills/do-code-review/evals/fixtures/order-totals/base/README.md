# order-totals

Works out what an order costs. All amounts are integer cents.

`checkout(order)` in `src/checkout.js` is the only public entry point (see `exports` in `package.json`). The other modules are internal and are called only through it.

## Pricing rules

- The subtotal is the sum of `price × qty` over the order's items.
- Tax is 8% of the subtotal, rounded to the nearest cent.
- Shipping costs 500, and is free when the subtotal is 5000 or more.

Run the tests with `npm test`. There is nothing to install.
