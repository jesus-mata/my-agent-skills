# 33: No double bookings, and a waitlist

## What to build

Two teams keep turning up at the same room. `book` starts refusing a time that is taken, and people can wait for a slot: `joinWaitlist(store, { roomId, userId, start, end })` puts a request at the end of the waitlist and returns `{ request }`, whether or not the time is taken.

## Acceptance criteria

- [ ] `book` returns `{ error: 'taken' }` when the room has an active booking that overlaps the requested time. A booking may start at the moment another ends.
- [ ] `book` and `joinWaitlist` return `{ error: 'too_long' }` for more than 4 hours.
- [ ] `cancel` returns `{ error: 'not_yours' }` when the user is not the one who booked, and changes nothing.
- [ ] When a booking is cancelled, the first waitlisted request that overlaps the freed time and that no active booking of the room overlaps is booked and leaves the waitlist. `cancel` returns that booking as `promoted`, or `null` when there is none.
