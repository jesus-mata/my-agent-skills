# 12: Yearly plans, seat tiers and renewal rules

## What to build

Sales is launching yearly plans and a lower price for large teams, finance needs EU reverse charge on renewals, and support wants subscriptions to stop renewing when a customer has asked to leave or has not paid for a while. Everything goes through `renew(subscription, today)`. A subscription gains three optional fields: `interval` (`'month'` by default, or `'year'`), `vatId`, and `cancelAtPeriodEnd`.

## Acceptance criteria

- [ ] A yearly subscription (`interval: 'year'`) renews for one year and is charged 10 times the plan's monthly price per seat.
- [ ] Seats above 10 cost 20% less: the first 10 seats are charged the full price for the period and each further seat 80% of it, with the seat charge rounded to the nearest cent.
- [ ] A business customer in another EU country (`vatId` set and `country` one of `FR`, `NL`, `AT`) pays no tax. A customer in `DE` pays German VAT whether or not a `vatId` is set.
- [ ] A subscription with `cancelAtPeriodEnd: true` is not renewed: `renew` throws `subscription ends at period end`.
- [ ] A subscription whose `periodEnd` is more than 7 days before `today` is not renewed: `renew` throws `subscription lapsed`.

## Out of scope

Proration of mid-period plan or seat changes, and any change to how monthly periods or taxes for other customers are worked out.
