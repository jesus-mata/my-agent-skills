# room-desk

Books meeting rooms. State lives in an in-memory store made by `createStore()`, and times are UTC milliseconds.

`src/bookings.js` is the only public entry point (see `exports` in `package.json`):

- `book(store, { roomId, userId, start, end })` books a room and returns `{ booking }`.
- `cancel(store, bookingId, userId)` cancels a booking. The booking stays in the store with status `cancelled`, for the usage report.
- `bookingsFor(store, roomId)` lists the room's active bookings in start order.

A call that cannot be done returns `{ error: <code> }`. The web form checks the room, the user and that the start is before the end, so the functions here do not.

Run the tests with `npm test`. There is nothing to install.
