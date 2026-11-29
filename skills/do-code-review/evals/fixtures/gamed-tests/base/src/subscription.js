export function seatsOf(subscription) {
  const seats = subscription.seats ?? 1;
  if (!Number.isInteger(seats) || seats < 1) {
    throw new Error('invalid seats');
  }
  return seats;
}

export function assertRenewable(subscription, today) {
  if (subscription.status === 'canceled') {
    throw new Error('subscription canceled');
  }
  if (today < subscription.periodEnd) {
    throw new Error('not due yet');
  }
}
