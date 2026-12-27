# Decision block

One block per decision in the doc's "Decisions" section. The author reads a block to challenge
the choice before signing it off. The implementing agent reads it to learn what is settled and
why, so it does not reopen the choice.

## Order

Blocks follow the **design tree**, not the order the questions were asked. Keep each theme together, without headings for the themes.
Within a theme, the hard-to-reverse and most consequential decisions come first, and a decision
comes after the ones it depends on. Number them D1, D2, … in that order.

## Format

```markdown
<a id="d3"></a>
### D3. <The decision, stated as a fact>

**Status:** <Decided | Proposed | Open> · **Reversibility:** <easy | hard> · **Depends on:** <D1, D2 | none>

<Forces: what made this a question. The constraint, the current behaviour, the tension.>

<Options that lost: each alternative that was really considered, what it offered, why it lost.>

<The choice, and the reason it won.>

<What we accept: the costs and limits that come with the choice.>

**Needed:** <the input wanted, and from whom>
```

- The **title** states the decision as a fact ("Exports are stored in S3"), so the doc's outline
  reads as a summary of the design.
- The four paragraphs keep that order and carry no sub-headings. They are prose in full
  sentences, in the first person plural: "We considered…", "We chose…", "We accept…".
- A paragraph with no source is left out. A block where no alternative was weighed has no
  options paragraph, and one whose costs were never discussed has no "We accept" paragraph. The
  block is shorter, and the author can see what was not weighed.
- Use a table for the options only when three or more are compared on the same criteria. The
  paragraph after it still says why the others lost.
- The **Needed** line appears on Proposed and Open decisions only. It is one sentence: the input
  wanted, and from whom. It names a person only when the human or the feedback named one for
  this decision. Otherwise it says "the author" for a choice about how the system is built, and
  "the reviewers" for one that needs what only they know, when the header lists them.
- The anchor line (`<a id="d3"></a>`) lets "Decisions needed" link to the block and keeps the
  link alive when the title changes.

## Worked example

```markdown
<a id="d3"></a>
### D3. Webhook deliveries are retried from an outbox table in Postgres

**Status:** Proposed · **Reversibility:** hard · **Depends on:** D1

A delivery can fail for hours while a customer's endpoint is down, and the event has to survive
a deploy or a crash in the meantime. Today the API sends the webhook inside the request that
caused it, so a failed send is lost and a slow endpoint slows our own response.

We considered retrying in memory with a backoff timer, which needs no new storage but loses
every pending delivery on restart. We also considered a dedicated queue service, which handles
retries and backoff out of the box but adds a second system to keep consistent with the
database: an order could commit while its event is never enqueued.

We chose an outbox table written in the same transaction as the change it announces, drained by
a worker. The event exists if and only if the change committed, and it runs on the database we
already operate.

We accept that delivery is at-least-once, so customers must deduplicate on the event id, and
that the worker's polling adds a delay of up to a few seconds.

**Needed:** sign-off from the platform team that the outbox's write volume is acceptable on the
primary.
```

## Open decisions

An Open decision has no choice to state, so its title is the question and its last two
paragraphs change: the options are all still live, and the block ends on the leaning, or on "We
have no leaning yet." When no source gives an option, say what an answer has to satisfy.

```markdown
<a id="d5"></a>
### D5. How long do we keep retrying a dead endpoint?

**Status:** Open · **Reversibility:** easy · **Depends on:** D3

Every pending delivery is a row the worker revisits, so retrying forever grows the outbox
without bound. Giving up too early drops events for a customer whose endpoint was down over a
weekend.

Retrying for 24 hours keeps the table small but does not cover a weekend outage. Retrying for
72 hours covers it and triples the worst-case backlog. Retrying until the customer disables the
webhook never drops an event but needs a separate cleanup job.

We lean towards 72 hours, because the backlog it allows is still small next to the orders table.

**Needed:** from the support team, the longest endpoint outage a customer has recovered from.
```

## Review note

A block whose choice changes or reopens after the first pass gains one closing line, after the
Needed line if there is one. A sign-off alone adds none. It gives the date of the pass, what
changed, why, and on whose input:

```markdown
*Changed in review (2026-12-03): was "retried in memory with backoff". Moved to an outbox after
the platform team showed that a deploy drops every pending delivery.*
```
