Target: main...feature/waitlist (162194e..fca450b)
Intent: docs/tickets/0033-waitlist.md
Lenses: Intent: subagent | Correctness: subagent | Context: subagent | Rules: not run: no rule files at Start
Verify: 4 subagent / 0 inline, reproduction on

## Criteria

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | `book` returns `{ error: 'taken' }` when the room has an active booking that overlaps the requested time. A booking may start at the moment another ends. | not met | Finding 1 |
| 2 | `book` and `joinWaitlist` return `{ error: 'too_long' }` for more than 4 hours. | met | `src/bookings.js:8`, `src/waitlist.js:4` |
| 3 | `cancel` returns `{ error: 'not_yours' }` when the user is not the one who booked, and changes nothing. | met | `src/bookings.js:23` |
| 4 | When a booking is cancelled, the first waitlisted request that overlaps the freed time and that no active booking of the room overlaps is booked and leaves the waitlist. `cancel` returns that booking as `promoted`, or `null` when there is none. | met | `src/waitlist.js:11-20` |

## Findings

High
1. `src/bookings.js:11` A booking that starts at the moment another ends is refused as taken [Intent, Correctness] (supported)
   Trigger: `book` for room `oak` from 10:00 to 11:00 when `oak` has an active booking from 9:00 to 10:00
   Impact: It returns `{ error: 'taken' }`, so back-to-back meetings cannot be booked.
   Evidence: `src/bookings.js:11` compares with `<=` on both sides, so two times that only touch count as an overlap. The ticket says a booking may start at the moment another ends.

## Dismissed

- `src/waitlist.js:12` Cancelling a booking can promote a waitlisted request that overlaps another active booking (High, Refuted)
  Why: `promoteFrom` books the request through `book`, whose overlap check at `src/bookings.js:9-13` refuses a time that is taken, so a promotion can never double-book the room.
- `src/bookings.js:32` `bookingsFor` lists cancelled bookings as well, although the README says it lists the active ones (Medium, Pre-existing)
  Why: The function is the same at 162194e, where `cancel` already kept cancelled bookings in the store.
- `src/bookings.js:22` `cancel` crashes with a TypeError on an unknown booking id (High, Refuted)
  Why: `src/bookings.js:22` returns `{ error: 'not_found' }` before anything reads the booking.

Findings: 0 critical / 1 high / 0 medium / 0 low / 3 dismissed
RESULT: FAIL
