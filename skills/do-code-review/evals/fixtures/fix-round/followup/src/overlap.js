export function overlaps(a, b) {
  return a.start < b.end && b.start < a.end;
}

/** Whether another booking of the room is in the way of the request. */
export function isTaken(store, request) {
  return [...store.bookings.values()].some(
    (other) => other.roomId === request.roomId && overlaps(other, request),
  );
}
