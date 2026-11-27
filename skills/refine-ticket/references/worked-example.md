# A correction, from report to ticket

**The report.** A ticket said that saving a shipment's address returned a `500` when two
operators edited the same shipment at once. Its explanation: the transaction's read view is
fixed before the other transaction commits the row, so the read-back after the write cannot see
it. It proposed three fixes and chose none.

**The check.** Reading the code confirmed the write and the read-back. A search would have
stopped there, with the claim "verified". The reproduction, two sessions against a real MySQL,
broke it: with two different addresses the read-back returned the row and both requests got
`200`. The engine's documentation says why: a transaction sees the rows it updates, even when
another transaction committed them after its read view was taken.

The `500` was real, so something was missing. The cause as reported would fire on every
concurrent edit, and support had seen it a few times a month. That mismatch pointed at a
**missing condition**, and the second reproduction found it: the write has to change **no
values**. The engine then creates no new version of the row, and the row stays outside the
read view.

**What the correction changed.**

1. **The reproduction inverted.** The report's scenario, two operators typing different
   addresses, is the case that works. The case that fails is one operator's double submit with
   an identical body.
2. **The criteria moved** onto the real condition: the identical save returns `200`. The
   report's scenario became the criterion for what must stay the same.
3. **One proposed fix stopped being a guess.** The locking read was observed returning the row
   in the failing case, so the ticket states it as a decision.
4. **A snippet earned its place.** The two-row result table of the reproduction went into the
   body, because it pins the condition where prose kept blurring it.

The `Refined` comment recorded what the ticket had said and how the correction was checked,
for the people who had read the old body. The ticket itself is the filled-in example in
[template.md](template.md).
