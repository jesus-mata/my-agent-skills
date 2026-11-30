import { addPeriod } from './dates.js';
import { priceFor } from './plans.js';
import { assertRenewable, intervalOf, seatsOf } from './subscription.js';
import { taxFor } from './tax.js';

export function renew(subscription, today) {
  assertRenewable(subscription, today);
  const interval = intervalOf(subscription);
  const subtotal = priceFor(subscription.plan, interval) * seatsOf(subscription);
  const tax = taxFor(subtotal, subscription);
  return {
    periodStart: subscription.periodEnd,
    periodEnd: addPeriod(subscription.periodEnd, interval),
    subtotal,
    tax,
    total: subtotal + tax,
  };
}
