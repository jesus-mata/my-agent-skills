import { addMonths } from './dates.js';
import { priceFor } from './plans.js';
import { assertRenewable, seatsOf } from './subscription.js';
import { taxFor } from './tax.js';

export function renew(subscription, today) {
  assertRenewable(subscription, today);
  const subtotal = priceFor(subscription.plan) * seatsOf(subscription);
  const tax = taxFor(subtotal, subscription.country);
  return {
    periodStart: subscription.periodEnd,
    periodEnd: addMonths(subscription.periodEnd, 1),
    subtotal,
    tax,
    total: subtotal + tax,
  };
}
