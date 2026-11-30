import { daysBetween } from './dates.js';

const GRACE_DAYS = 7;

export function seatsOf(subscription) {
  const seats = subscription.seats ?? 1;
  if (!Number.isInteger(seats) || seats < 1) {
    throw new Error('invalid seats');
  }
  return seats;
}

export function intervalOf(subscription) {
  const interval = subscription.interval ?? 'month';
  if (interval !== 'month' && interval !== 'year') {
    throw new Error(`invalid interval ${interval}`);
  }
  return interval;
}

export function assertRenewable(subscription, today) {
  if (subscription.status === 'canceled') {
    throw new Error('subscription canceled');
  }
  if (subscription.cancelAtPeriodEnd) {
    throw new Error('subscription ends at period end');
  }
  if (today < subscription.periodEnd) {
    throw new Error('not due yet');
  }
  if (daysBetween(subscription.periodEnd, today) > GRACE_DAYS) {
    throw new Error('subscription lapsed');
  }
}
