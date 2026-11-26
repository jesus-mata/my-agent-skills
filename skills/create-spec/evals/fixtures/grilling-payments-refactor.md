# Grilling transcript: payment provider boundary

Project: a TypeScript monolith (Node, Express, Postgres). The checkout module calls the Stripe SDK
directly from 14 places: charges, refunds, and webhook handling. The team wants to add Adyen next
quarter, and nobody can test checkout without hitting Stripe's test mode.

## Round 1

❓ **Q1** - **The boundary**: Should all provider calls go through one `PaymentProvider` interface
owned by the payments module, with Stripe as its only implementation for now?

➡️ Yes. One deep module hides the SDK, and checkout depends only on the interface.

❓ **Q2** - **What the interface covers**: charge, refund, and parsing a webhook into our own
`PaymentEvent` type?

➡️ Yes, those three. Payouts stay out: only finance scripts use them.

**Human:** 1. yes. 2. yes, and payouts stay out of this entirely.

## Round 2

❓ **Q3** - **Behaviour**: Should this change no behaviour at all: same charges, same refunds, same
webhook outcomes, same error messages shown at checkout?

➡️ Yes. It is a refactor. Adding Adyen is a separate piece of work.

❓ **Q4** - **Testing**: Test checkout at its HTTP seam against an in-memory fake `PaymentProvider`,
and keep one contract test suite that runs against both the fake and Stripe test mode?

➡️ Yes. The contract suite keeps the fake honest.

**Human:** 3. yes, nothing a customer or finance can see changes. 4. yes. We never settled what
the fake does with idempotency keys though; I want to think about that.
