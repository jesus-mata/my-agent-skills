# billing-desk

The back office of a small subscription business: customers and their contacts, plans and subscriptions, invoices and late fees, payments and refunds, reminder emails, reports and outgoing webhooks. All amounts are integer cents and all times are UTC milliseconds. State lives in an in-memory store made by `createStore()`.

## Public entry points

Everything exported from `src/index.js` is public (see `exports` in `package.json`). Each function takes the store first and, where time matters, the current time last:

- Customers: `registerCustomer`, `getCustomer`, `suspendCustomer`, `addContact`, `primaryContact`
- Plans and subscriptions: `findPlan`, `annualPrice`, `startSubscription`, `renewSubscription`, `cancelSubscription`
- Invoices: `issueInvoice`, `getInvoice`, `voidInvoice`, `parseInvoiceNumber`, `findInvoiceByNumber`, `applyLateFee`
- Billing: `recordPayment`, `balanceOf`, `refundPayment`, `prorationCredit`
- Notifications: `queueEmail`, `markSent`, `sendPaymentReminder`, `sendOverdueReminders`
- Reports: `monthlyRevenue`, `revenueBySegment`, `agingReport`, `customerStatement`
- Webhooks: `registerEndpoint`, `dispatchEvent`

The modules under `src/` are grouped by area, and each test file sits next to the module it tests.

## Results

Every public function except `createStore` returns a result object. On success it is `{ ok: true, value, error: null }`; when the function cannot do what it was asked it is `{ ok: false, value: null, error: { code, message } }`, where `code` says why, for example `not_found`, `invalid_input`, `customer_suspended` or `overpayment`. Check `ok` before reading `value`. The `ok(value)` and `fail(code, message)` helpers that build them are exported too.

## Rules

- An invoice is due 15, 30 or 60 days after it is issued (`net15`, `net30`, `net60`; `net30` by default).
- A late fee of 0.1% of the balance per full day late applies once an invoice is more than 3 full days past due, capped at 10% of the balance.
- Renewing a subscription bills the next month and moves the period forward.

Run the tests with `npm test`. There is nothing to install.
