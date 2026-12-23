import { promoteFrom } from './waitlist.js';
import { isTooLong } from './limits.js';
import { isTaken } from './overlap.js';

export { createStore } from './store.js';
export { joinWaitlist } from './waitlist.js';

export function book(store, request) {
  if (isTooLong(request)) return { error: 'too_long' };
  if (isTaken(store, request)) return { error: 'taken' };
  const { roomId, userId, start, end } = request;
  const booking = { id: store.nextId(), roomId, userId, start, end, status: 'active' };
  store.bookings.set(booking.id, booking);
  return { booking };
}

export function cancel(store, bookingId, userId) {
  const booking = store.bookings.get(bookingId);
  if (!booking) return { error: 'not_found' };
  if (booking.userId !== userId) return { error: 'not_yours' };
  if (booking.status === 'cancelled') return { error: 'already_cancelled' };
  booking.status = 'cancelled';
  booking.cancelledBy = userId;
  return { booking, promoted: promoteFrom(store, booking) };
}

export function bookingsFor(store, roomId) {
  return [...store.bookings.values()]
    .filter((booking) => booking.roomId === roomId)
    .sort((a, b) => a.start - b.start);
}
