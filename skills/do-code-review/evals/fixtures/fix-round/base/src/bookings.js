export { createStore } from './store.js';

export function book(store, { roomId, userId, start, end }) {
  const booking = { id: store.nextId(), roomId, userId, start, end, status: 'active' };
  store.bookings.set(booking.id, booking);
  return { booking };
}

export function cancel(store, bookingId, userId) {
  const booking = store.bookings.get(bookingId);
  if (!booking) return { error: 'not_found' };
  if (booking.status === 'cancelled') return { error: 'already_cancelled' };
  booking.status = 'cancelled';
  booking.cancelledBy = userId;
  return { booking };
}

export function bookingsFor(store, roomId) {
  return [...store.bookings.values()]
    .filter((booking) => booking.roomId === roomId)
    .sort((a, b) => a.start - b.start);
}
