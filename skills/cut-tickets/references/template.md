# Ticket template

Copy everything between the rules into the ticket and replace every `<...>`. Keep the headings and
their order: the engines that run tickets, the reviewers and `/refine-ticket` all find things by
heading. `/refine-ticket` has its own template with the same headings, for a ticket with no
spec: a change to the headings belongs in both. The ticket's title is the issue title; a
local-markdown tracker puts it in the file, as [local-markdown.md](local-markdown.md) shows.

The ticket has three readers: the agent that builds it, the reviewer that checks the diff against
it, and the E2E run that proves its criteria. None of them was in the conversation, and the first
one cannot ask. So:

- Write about the system. The only traces of the cut are the Parent lines and the label
  "Decided while cutting".
- Each line has a source and says which: a spec id (`AC-4`, `D-2`, `NFR-1`, `Q-1`), a spec
  section, "decided while cutting", or the code at the base commit.
- State behaviour and decisions. Leave out step lists: an agent told what must be true finds a
  better route than one told which lines to type.
- A section with nothing to say reads `None.`, except the two marked "only for", which are left
  out.

---

## Parent

Spec: <#N or `path`>, <spec title><, local copy `<path>` when the spec is an issue>
Cut <YYYY-MM-DD> at base commit `<short sha>`. This ticket sets the scope. The spec is background.

## What to build

<One paragraph from outside the system: who does what, what happens today, and what happens once
this ticket is merged. A reader who stops here knows what done looks like. Use the glossary's
terms.>

<Only when the ticket has blockers: "Builds on", with one or two lines on what they leave in place
for this ticket, named by contract.>

## Acceptance criteria

- [ ] **AC-<n>** (<US-n or INV-n>): Given <precondition>, when <action>, then <observable result>.
- [ ] **TC-<n>** (<source>): Given <precondition>, when <action>, then <observable result>.

## Decisions and constraints

- **D-<n>**: <the decision, in one line>
- **NFR-<n>**: <the requirement, with its number and condition>
- **Constraint**: <what the implementation must respect> (<the spec section or ADR it comes from>)
- **Decided while cutting**: <the answer to a gap, in one line>
- **Free**: <choices left to the builder that could be mistaken for decisions>
- **Assumes**: <a fact this ticket depends on>. If it does not hold, stop and report.

## Code pointers

Checked at `<short sha>`. Search by symbol name if a file has moved, and search before concluding
that something does not exist.

- **Change**: `<symbol>` in `<path>`: <the role it plays in this ticket>
- **Follow**: `<symbol>` in `<path>`: <the pattern to imitate>
- **From <ticket>**: <the contract that ticket delivers, by name>

## Verification

- **Seam**: <the seam from the spec's Testing decisions where these criteria are tested>
- **Entry point**: <the endpoint, command or screen that exercises the behaviour by hand>
- **Prior art**: <existing tests the new ones should look like, as `test name` in `path`>
- **By reading**: <what no test at the seam can prove, for the reviewer to check in the diff>
- **Gate**:

  ```sh
  <the commands from the spec's Gate section>
  ```

## Out of scope

- <AC ids that another ticket of this spec owns, with one word on what they are>
- <an item from the spec's Out of scope that this slice could drift into, with the reason>

## Open questions

<Only for a held ticket: the deferred gap, as a question, and what waits on it.>

## Needs a human

<Only for a human ticket: what only a human can do here, why an agent cannot, and what tells the
waiting tickets it is done.>

## Blocked by

- <#n or NN> <title>: needs <what it delivers>
- <#n or NN> <title>: ordering, both edit <the shared surface>

---

## Rules by section

**Title.** Name the behaviour the ticket makes work, in the glossary's terms: "Download a finished
export", not "Add export download endpoint".

**Acceptance criteria.**

- Copy each spec criterion the ticket owns word for word, with its id and its story or invariant.
  One wording per criterion is what lets the reviewer and the E2E run match the ticket to the
  spec.
- One physical line per criterion. The engines read each `- [ ]` line on its own and drop a
  wrapped second line. Join a criterion that the spec wrapped.
- A ticket criterion (`TC-n`, numbered per ticket) is behaviour the ticket must deliver that no
  spec criterion states. Its tag is its source: a spec id with an observable effect (`D-4`,
  `Q-1`), a spec section (`spec Constraints`), `decided while cutting`, `prefactor` for what a
  prefactor must preserve, or `for <ticket>` for a contract the next tickets build on.
- Write a ticket criterion as observable behaviour too: "the session tests pass unchanged" is a
  criterion, "extract a `Clock` interface" is a step.
- A ticket that changes existing behaviour carries a criterion for what must stay the same.
  Take it from an `INV-n` or a constraint of the spec.

**Decisions and constraints.** Only what this ticket's code depends on. Restate the decision in
one line and cite its id; the rationale stays in the spec. An answer closed from prior art
cites the code or the standard it follows. A `Free` line is optional: use it when the cold read
shows a reader cannot tell a free choice from a missing decision.

An `Assumes` line is for a fact the ticket breaks without and cannot make true itself, and that
the agent can check: something a blocker promises, a property of the environment, or that the
gate passes at the base commit. It gives the agent a named reason to stop, where it would
otherwise build around the hole. State the fact alone, with nothing about how the ticket was
written.

**Code pointers.**

- Name the symbol first, then its file. A symbol is a name that `git grep` finds defined in that
  file: a function, a class, a type, a test function, a route, a table, a config key. The symbol
  is what survives a move; the path is a hint that saves a search.
- Use no line numbers, no line ranges and no links that pin a line. They are wrong after the next
  commit to that file, and sibling tickets commit to the same files.
- `Change` is where the behaviour lives today. `Follow` is prior art to imitate. Three to six
  pointers are enough: the agent reads the repo itself, so list what it could not find quickly.
- Code that an earlier ticket will create does not exist at the base commit. Name it by contract
  under `From`: "the export job that marks an export ready", not a path. `From` may name any
  earlier ticket whose result this one uses, including one that is not a direct blocker.
- When something the ticket reuses already exists, point at it by symbol, so the agent finds it
  and does not build it a second time.
- A snippet belongs in a ticket only when it pins a decision more precisely than prose can (a
  schema, a type shape, a state machine). Trim it to the lines that carry the decision.

**Verification.**

- The seam and prior art come from the spec's Testing decisions, checked against the code. When
  a criterion needs a variation of the seam, such as a dependency made unavailable or a lower
  configured value, say so on the Seam line.
- The entry point is what the E2E run uses to see the behaviour, so make it concrete: the route
  with its method, the command with its flags, the screen with how to reach it, and any setup it
  needs.
- `By reading` holds what is true and the gate cannot show, such as atomicity under concurrent
  requests. Leave the line out when there is nothing.
- The gate commands are the spec's, copied exactly.

**Out of scope.** Name sibling work by its `AC` ids, which exist before the sibling tickets have
numbers, or by its title when it owns none. This list is what keeps an agent that also read the
spec from building its neighbours.

**Blocked by.** List the direct blockers, each with its kind. Mention no other issue number in
this section: the engines treat every reference under this heading as a blocker. It reads
`None (can start immediately)` when there is none.

## A filled-in ticket

```markdown
## Parent

Spec: #212, Order exports, local copy `docs/specs/2026-11-20-order-exports.md`
Cut 2026-11-26 at base commit `4c1e9ab`. This ticket sets the scope. The spec is background.

## What to build

An account admin downloads a finished export from the Exports list. Today a finished export
shows as ready and there is nothing to click. After this ticket, a ready export has a download
action that hands the browser a link valid for 15 minutes, and an export that is not ready or
belongs to another account cannot be downloaded.

Builds on #231, which leaves an export record that becomes `ready` with the storage key of its
file once the job has written it.

## Acceptance criteria

- [ ] **AC-6** (US-1): Given a ready export of the admin's account, when the admin asks to download it, then they receive a link to the file that works for 15 minutes.
- [ ] **AC-7** (US-1): Given an export that is still running, when the admin asks to download it, then the response is `409` and no link is created.
- [ ] **TC-1** (D-4): Given a ready export of another account, when the admin asks to download it, then the response is `404`, the same as for an export that does not exist.

## Decisions and constraints

- **D-4**: The file is downloaded from the dashboard behind login. The signed URL is created at click time and lasts 15 minutes.
- **D-3**: Export files live in S3.
- **Constraint**: An admin sees only the exports of their own account. (spec Constraints)
- **Assumes**: the export record from #231 stores the file's storage key once it is ready. If it does not hold, stop and report.

## Code pointers

Checked at `4c1e9ab`. Search by symbol name if a file has moved, and search before concluding
that something does not exist.

- **Change**: `exportsRouter` in `src/api/exports/router.ts`: the routes of the Exports list
- **Follow**: `signInvoiceUrl` in `src/billing/invoices.ts`: how a signed S3 URL is created here
- **Follow**: `requireAccountAdmin` in `src/api/middleware/auth.ts`: scoping a route to the admin's account
- **From #231**: the export record with its `ready` state and storage key

## Verification

- **Seam**: the HTTP API against a real Postgres and LocalStack for S3
- **Entry point**: `POST /exports/{id}/download` as a signed-in account admin, after an export has finished
- **Prior art**: `creates a signed url for an invoice` in `test/billing/invoices.test.ts`
- **By reading**: the signed URL is never written to the application log
- **Gate**:

  ```sh
  pnpm lint
  pnpm test
  ```

## Out of scope

- AC-8 (support agent downloads on behalf of an account): another ticket of this spec.
- Emailing the link: excluded by the spec, because emailed links get forwarded.

## Blocked by

- #231 Run an export in the background: needs the export record and its `ready` state
```
