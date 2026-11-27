# Ticket template

This is the `/cut-tickets` format for a ticket that has no spec. The headings and their order
are the same in both skills, because the engines that run tickets and the reviewers find things
by heading: a change to them belongs in both templates. A ticket that has a parent spec keeps
the body it has, with the changes listed under
[A ticket that has a parent spec](#a-ticket-that-has-a-parent-spec).

Copy everything between the rules into the draft and replace every `<...>`. The ticket's title
is the issue title.

The ticket has three readers: the agent that builds it, the reviewer that checks the diff
against it, and the E2E run that proves its criteria. None of them was in the conversation, and
the first one cannot ask. So:

- Write about the system. How the ticket was refined goes in the `Refined` comment.
- Each line has a source and says which: `ticket` (the original body or a comment), `code`
  (what the base commit already implies), or `decided while refining`.
- State behaviour and decisions. Leave out step lists: an agent told what must be true finds a
  better route than one told which lines to type.
- A section with nothing to say reads `None.`, except the two marked "only for", which are left
  out.

---

## What to build

<One paragraph from outside the system: who does what, what happens today, and what happens once
this ticket is merged. A reader who stops here knows what done looks like. Use the glossary's
terms.>

### Why it fails

<Only for a bug: the verified cause, with the condition that makes it fire.>

## Acceptance criteria

- [ ] **AC-<n>** (<source>): Given <precondition>, when <action>, then <observable result>.

## Decisions and constraints

- **Decided while refining**: <the answer to a gap, in one line>
- **Constraint**: <what the implementation must respect> (<the ADR, comment or code it comes from>)
- **Free**: <choices left to the builder that could be mistaken for decisions>
- **Assumes**: <a fact this ticket depends on>. If it does not hold, stop and report.

## Code pointers

Checked at `<short sha>`. Search by symbol name if a file has moved, and search before concluding
that something does not exist.

- **Change**: `<symbol>` in `<path>`: <the role it plays in this ticket>
- **Follow**: `<symbol>` in `<path>`: <the pattern to imitate>

## Verification

- **Seam**: <the highest existing seam where these criteria are tested>
- **Entry point**: <the endpoint, command or screen that exercises the behaviour by hand>
- **Prior art**: <existing tests the new ones should look like, as `test name` in `path`>
- **By reading**: <what no test at the seam can prove, for the reviewer to check in the diff>
- **Gate**:

  ```sh
  <the commands that build, lint and test the repo>
  ```

## Out of scope

- <what the ticket could drift into, with the reason it is left out>
- <a part that is already done, with the symbol that does it>
- <a part another issue covers, with its identifier>

## Open questions

<Only for a held ticket: the deferred gap, as a question, and what waits on it.>

## Needs a human

<Only for a human ticket: what only a human can do here, and why an agent cannot.>

## Blocked by

- <#n> <title>: needs <what it delivers>

---

## Rules by section

**Title.** Name the behaviour the ticket makes work, in the glossary's terms: "Save an address
that was submitted twice", not "Fix 500 in updateAddress". Keep a title that already does.

**What to build.** For a bug, the paragraph states the condition that fails, the one the
verification found. `### Why it fails` then gives the cause in a few lines, with the reason
behind anything that looks arbitrary: "the read-back must not open a second transaction,
because the handler's rollback would no longer cover it" lets the builder reason about a case
you did not foresee. Leave the subsection out of an enhancement or a tech-debt ticket.

**Acceptance criteria.**

- Number them `AC-1`, `AC-2` and so on, within the ticket. The id is what lets the reviewer and
  the E2E run name a criterion.
- One physical line per criterion. The engines read each `- [ ]` line on its own and drop a
  wrapped second line.
- Each one is behaviour someone can observe at the seam. "The read-back returns the row when
  the update changed no values" is a criterion. "Use a locking read" is a step: a builder who
  never reproduced the bug can tick it.
- The first criterion of a bug is the broken behaviour, under the condition that breaks it.
- A ticket that changes existing behaviour carries a criterion for what must stay the same.
  Regressions are what a reviewer forgets to ask for.
- When the ticket touches an error path, one criterion says what the caller is told.
- The source tag is where the behaviour was decided: `ticket`, `code` or
  `decided while refining`.

**Decisions and constraints.** Only what this ticket's code depends on, one line each. An
answer closed from prior art cites the code or the standard it follows. A `Free` line is
optional: use it when the cold read shows a reader cannot tell a free choice from a missing
decision.

An `Assumes` line is for a fact the ticket breaks without and cannot make true itself, and that
the agent can check: a claim nobody could verify, a secret that a human provides, a pull
request that must be merged, or that the gate passes at the base commit. It gives the agent a
named reason to stop, where it would otherwise build around the hole. State the fact alone.

**Code pointers.**

- Name the symbol first, then its file. A symbol is a name that `git grep` finds defined in that
  file: a function, a class, a type, a test function, a route, a table, a config key. The symbol
  is what survives a move, and the path is a hint that saves a search.
- Use no line numbers, no line ranges and no links that pin a line. They are wrong after the next
  commit to that file.
- `Change` is where the behaviour lives today. `Follow` is prior art to imitate. Three to six
  pointers are enough: the agent reads the repo itself, so list what it could not find quickly.
- When something the ticket reuses already exists, point at it by symbol, so the agent finds it
  and does not build it a second time.
- A snippet belongs in a ticket only when it pins a decision more precisely than prose can (a
  schema, a type shape, a state machine, the result table of a reproduction). Trim it to the
  lines that carry the decision.
- For code on an unmerged pull request, the first line reads
  `Checked at <short sha>, the head of pull request <#n>.`

**Verification.**

- The seam is the highest existing one that can observe the criteria. When a criterion needs a
  variation of it, such as a dependency made unavailable or two requests in flight, say so on
  the Seam line. When a weaker seam would pass a wrong build, say why: "a database double is not
  enough, because what fails is the engine's row versioning".
- The entry point is what the E2E run uses to see the behaviour, so make it concrete: the route
  with its method, the command with its flags, the screen with how to reach it, and any setup it
  needs.
- `By reading` holds what is true and the gate cannot show. Leave the line out when there is
  nothing.
- The gate commands come from the repo's build files and CI config, copied exactly.

**Out of scope.** Each entry has its reason. "Not needed for the caller to stop seeing the 500"
is a complete one. This list keeps the builder from widening the ticket, and from worrying that
something was forgotten.

**Blocked by.** List the direct blockers. Mention no other issue number in this section: the
engines treat every reference under this heading as a blocker. It reads
`None (can start immediately)` when there is none. A blocker means the work cannot start
before it, which a related ticket does not. An unmerged pull request that holds the code this
ticket changes is a blocker, and the ticket also carries
`Assumes: pull request <#n> is merged`, because an engine reads a pull request closed without
merging as a blocker gone.

## A ticket that has a parent spec

The ticket was written by `/cut-tickets` and its template is the one to follow. Refining it
changes this much:

- `## Parent` and every spec-owned `AC-n` line stay word for word.
- An answered gap is a line under Decisions and constraints, **Decided while refining**. When
  the answer has an effect someone can observe, it also gets a ticket criterion:
  `- [ ] **TC-<n>** (decided while refining): Given …, when …, then ….`
- `## Open questions` goes once its question is answered.
- A criterion trimmed from the ticket is named under Out of scope by its `AC-n` id, as "another
  ticket of this spec".

## A filled-in ticket

The ticket that came out of [the worked example](worked-example.md).

```markdown
## What to build

An operator who saves a shipment's delivery address twice with the same values, by a double
click or a retried request, gets a `500` on the second save. After this ticket, the second save
answers like the first: `200` with the shipment as stored. Two operators saving different
addresses already works and stays as it is.

### Why it fails

`updateAddress` writes the row and reads it back inside one transaction. When the write changes
no values, MySQL creates no new version of the row. A row that another transaction committed
after this one began then stays outside its read view, the read-back finds nothing, and the
handler throws. A write that changes a value does not fail, because the transaction sees the
rows it updates:

| Second save | Read-back | Response |
| --- | --- | --- |
| a different address | returns the row | `200` |
| the identical address | returns nothing | `500` |

## Acceptance criteria

- [ ] **AC-1** (ticket): Given a shipment whose address another request saved while this request was open, when the operator saves the identical address, then the response is `200` with the shipment as stored.
- [ ] **AC-2** (code): Given two operators saving different addresses for one shipment at the same time, when both requests finish, then both get `200` and the stored address is the one committed last.
- [ ] **AC-3** (decided while refining): Given a shipment deleted while the request was open, when the operator saves an address, then the response is `404` with the error body of an unknown shipment.

## Decisions and constraints

- **Decided while refining**: the read-back is a locking read. It returned the row in the failing case of the reproduction.
- **Constraint**: a request runs in one transaction (ADR-0012), so the read-back opens no second one.
- **Free**: whether the locking read is a new repository method or an option of the existing one.

## Code pointers

Checked at `9f2c1d4`. Search by symbol name if a file has moved, and search before concluding
that something does not exist.

- **Change**: `updateAddress` in `src/shipments/address.ts`: writes the address and reads the shipment back
- **Change**: `findShipment` in `src/shipments/repository.ts`: the plain read used for the read-back
- **Follow**: `reserveStock` in `src/inventory/reserve.ts`: a locking read inside a request's transaction

## Verification

- **Seam**: the HTTP API against a real MySQL, with two requests in flight. A database double is not enough, because what fails is the engine's row versioning.
- **Entry point**: `PUT /shipments/{id}/address`, sent twice with the same body while the first is uncommitted
- **Prior art**: `two reservations for the last unit` in `test/inventory/reserve.test.ts`
- **Gate**:

  ```sh
  pnpm lint
  pnpm test
  ```

## Out of scope

- Disabling the Save button while a save is in flight: a retried request reaches the API whatever the button does.
- The other handlers that read back after a write: none of them can write a row without changing it.

## Blocked by

None (can start immediately)
```
