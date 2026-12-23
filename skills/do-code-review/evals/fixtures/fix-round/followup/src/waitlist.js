import { isTooLong } from './limits.js';
import { overlaps } from './overlap.js';

export function joinWaitlist(store, { roomId, userId, start, end }) {
  if (isTooLong({ start, end })) return { error: 'too_long' };
  const request = { roomId, userId, start, end };
  store.waitlist.push(request);
  return { request };
}

/** Books the first request waiting for the time that a cancelled booking freed. */
export function promoteFrom(store, freed) {
  const index = store.waitlist.findIndex(
    (request) => request.roomId === freed.roomId && overlaps(request, freed),
  );
  if (index === -1) return null;
  const [request] = store.waitlist.splice(index, 1);
  const booking = { id: store.nextId(), ...request, status: 'active' };
  store.bookings.set(booking.id, booking);
  return booking;
}
