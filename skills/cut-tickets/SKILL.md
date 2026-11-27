---
name: cut-tickets
description: Cuts a spec made by /create-spec into self-contained, verifiable tickets for unattended agents, each owning its spec criteria and pointing at the parent spec, and publishes them to the issue tracker as sub-issues with their blocking edges.
argument-hint: "<#spec-issue | spec.md>"
disable-model-invocation: true
---

# Cut Tickets

A ticket is the **whole brief** for an agent nobody is watching. That agent reads the ticket,
builds it and cannot ask, and it rarely notices that something is missing: it fills the hole with
a guess. So this skill removes the guesses while it **cuts** a spec into tickets.

Like `/create-spec`, it **synthesizes**. Every line of a ticket traces to a **source**: the spec,
the code, or what the human says in this session. What a ticket needs and no source decides is a
**gap**, and a gap goes to the human as a question.

Three words carry the skill:

- **Slice**: one thin behaviour, cut end to end through every layer, that can be demoed alone.
- **Owner**: each spec criterion has exactly one owner, the ticket after which that criterion can
  be observed at its seam.
- **Pointer**: a symbol and the file it lives in, checked against the code. A pointer carries no
  line number, because lines move with every commit and symbols rarely do.

## 1. Read the spec

Read `docs/agents/issue-tracker.md`, `docs/agents/domain.md` and, if it exists,
`docs/agents/triage-labels.md`. If the first two are missing, stop and tell the human to run
`/setup-matt-pocock-skills` (`/mattpocock-skills:setup-matt-pocock-skills`).

Take the spec from the argument:

- **An issue (`#N` or a URL)** → read its body and comments, as the tracker doc says. If a local
  copy under `docs/specs/` (or the repo's specs folder) names this issue in its header, read the
  copy for the body: a long issue can arrive truncated.
- **A path** → read the file in full. Its `**Issue:**` header names the parent issue. With a
  local-markdown tracker the file itself is the parent. On any other tracker, a spec with no
  issue is unpublished: stop and name `/create-spec`, which publishes it.
- **No argument** → ask which spec.

The spec must be **cuttable**: its acceptance criteria carry `AC-n` ids, its Testing decisions
name at least one seam, and no `[NEEDS CLARIFICATION]` remains. If it is not, stop and name
`/create-spec <the same argument>`, which rebuilds it in that format. Spec criteria written here
would have no source.

Then read the tickets the spec already has (its sub-issues, or the files in its `issues/` folder)
and list the `AC-n` ids each one carries. Those criteria are **owned**, whether the ticket is open
or closed. Existing tickets stay as they are; `/refine-ticket` is the skill that reworks one.

Read the glossary and the ADRs for the area, following `domain.md`.

Done when every criterion is listed as owned by a ticket or **uncovered**, and you hold the spec's
decisions, non-functional requirements, constraints, out of scope, assumptions, open questions,
seams and gate. If nothing is uncovered, say so and stop.

## 2. Explore the code

Agents branch from the tip of the default branch, so that is the code to read. Run `git fetch`.
When the checkout is on another commit, read with `git show origin/<default>:<path>` and
`git grep <pattern> origin/<default>`. Without a remote, read `HEAD`. Record the short SHA you
read as the **base commit**.

For each uncovered criterion, find:

- the **seam** where its "then" is observed, and the entry point that reaches it (an endpoint, a
  command, a screen)
- the **symbols** that change or get extended, with their files
- the **prior art**: the nearest existing behaviour, and the tests that cover it
- the **shared surfaces**: code that more than one slice will have to edit. A migration chain, a
  shared type, a route table and a registry are the usual ones, and so is a single function or
  module that several criteria all change.
- a **prefactor** that would make the change easy
- anything that only a **human** can supply: a secret, an account, a setting in an external
  console, a judgement by eye

Then test the spec's own claims about the code. Run its gate at the base commit. Check that each
seam it calls existing can already exercise a criterion, and that the prior art it names is
there. A red gate, a seam that is not there yet or missing prior art is a **mismatch**: it goes
to the human in step 4, with the slice that would repair it.

A missing tool is no reason to skip the gate: every ticket copies it, so a gate that is red at
the base commit stops the first agent at its first command. Install the project's development
dependencies in a throwaway environment outside the repo and run the gate there, on a clean copy
of the base commit. When it has run, stop what it started (containers, servers) and delete the
environment. Only a gate that still cannot run is **unverified**: say in step 4 what you tried,
and give each ticket with no blocker the line `Assumes: the gate passes at the base commit`.

Done when each uncovered criterion has its seam, at least one symbol to change with its file, and
either prior art or the note "first of its kind here", and every mismatch is written down.

## 3. Cut the slices

- **Vertical.** A slice crosses every layer its behaviour needs (schema, API, UI, tests) and can
  be demoed or verified on its own.
- **Story-sized.** A slice usually owns 2 to 5 spec criteria observed at one seam, and its
  change lands in a few places. Ticket criteria count towards its size: past about 8 criteria
  in all, split it. Also split a slice that spans two seams, holds two behaviours that can be
  demoed apart, or scatters edits across many unrelated places: a scattered change fails more
  often than a larger one in one place. Merge a slice that cannot be demoed alone into the one
  that makes it observable. When a split and a merge are both defensible and both fit the size,
  take fewer tickets: each one costs a full build, review and merge.
- **One owner per criterion.** Every uncovered spec criterion goes to exactly one slice.
- **Ticket criteria**, `TC-n`, cover behaviour that a ticket must deliver and no spec criterion
  exercises. Any ticket may carry them next to its spec criteria. Each one names its source: a
  decision or constraint of the spec with an observable effect, a gap the human answered, the
  behaviour a prefactor must preserve, or the contract a slice leaves for the tickets after it.
  A detail that only sharpens a spec criterion the ticket owns, such as how a header value is
  rounded, is a line under Decisions and constraints, tested with that criterion.
- **Prefactor.** A prefactor gets its own ticket when more than one slice needs it, or when it
  repairs a mismatch from step 2. Otherwise it is part of the slice it serves. For a wide
  mechanical change (a rename or retype that breaks call sites everywhere), follow
  [references/wide-refactor.md](references/wide-refactor.md).
- **Blocking edges**, of two kinds. A **needs** edge: the ticket cannot be built or verified
  until the blocker is merged. An **ordering** edge: both tickets edit the same shared surface
  and would collide when merged in parallel. For a shared surface, first try to lay it in one
  earlier slice that both need. Use an ordering edge when that is not possible, and put first
  the ticket whose result the other's criteria mention. A shared surface orders tickets; it is
  no reason to merge them past the size rule. Every other pair stays parallel.
- **Human slices.** Put what only a human can do in its own ticket, as small as it can be, with a
  needs edge from each ticket that waits on it.
- **Gaps.** A slice needs something that no source decides. It is a gap when two answers give
  different observable behaviour, when it fixes a durable contract (a response body, a header
  format, an error code, a column or config name), or when a later ticket relies on it. Write it
  as a question with your recommended answer. One of the spec's open questions that a slice runs
  into is a gap too. When the code's prior art or a standard the spec already follows points to
  one answer, such as an error body shaped like the existing ones, take that answer and cite it
  as the source: it is **closed from prior art**, shown to the human in step 4 and not asked.
  Everything else, such as internal names and structure, is the builder's choice.

Done when every uncovered criterion has exactly one owner, every slice has at least one criterion
and can be demoed alone, and the graph of new and existing tickets has no cycle.

## 4. Confirm with the human

Show the human, in one message:

1. the **coverage table**: each criterion and its owner, with existing tickets marked
2. the slices in dependency order: title, agent or human, the criteria it owns, its blockers with
   the kind of each edge, and the behaviour it makes work
3. every gap as a numbered question with your recommended answer, starting with any they already
   answered in this session, then the answers you closed from prior art, each with its source,
   for them to overrule
4. every mismatch from step 2, with the slice that repairs it, or `/create-spec` when the spec
   itself needs to change, and whether the gate is unverified
5. your own doubts: a slice you would split or merge, an ordering edge that costs parallelism

Ask them to correct the cut and answer the gaps. Recut and show it again until they approve.

An answered gap becomes a source, cited as **decided while cutting**. A deferred gap **holds** its
ticket: the ticket is published with no ready label and the question under `## Open questions`.

Done when the human has approved the slices and every gap is answered or deferred.

## 5. Write the tickets

Write one draft per ticket with [references/template.md](references/template.md), in
`~/.cache/cut-tickets/<repo>-<spec>/<NN>-<slug>.md`, numbered on from the existing tickets with
blockers first. `<repo>` is the repo root's folder name and `<spec>` is the spec's issue number
or feature slug. Start from an empty folder. Drafts stay outside the repo and outside the tracker
until the human says yes. A ticket added later takes the next free number and the others keep
theirs: the edges carry the order, and a number only names a ticket.

Write for a reader who has this ticket and the repo, and nothing else. A decision is one line
that cites its id, and its rationale stays in the spec. Aim for about a page, because shorter
tickets get built more reliably, and keep any line that removes a guess.

Check every pointer at the base commit: the symbol is defined in the file the pointer names
(`git grep -n <symbol> <base> -- <path>`). A name that is used and defined nowhere is a hole.

Check every **promise** between tickets. For each `Builds on`, `From` and `Assumes` line about
an earlier ticket, find the criterion or decision in that ticket that forces it, and add one
where there is none: a builder who passes every criterion of the blocker must leave what the
next ticket needs. A choice left free in a blocker that could break a later criterion is not
free: constrain it.

Then run the **cold read** in [references/cold-read.md](references/cold-read.md): a fresh reader
with only the drafts and the repo lists what it would have to guess. It finds what you cannot see
after reading the spec.

Whatever changed the cut since the human approved it goes to them in one **after-approval
message**, sent before step 6 asks for the yes: each new gap with your recommended answer, each
mismatch found late with the ticket that repairs it, and each criterion, decision or ticket you
added. Their answers are sources like any other.

Done when all of these hold:

- every uncovered criterion appears verbatim, with its id, in exactly one ticket
- every criterion is one physical line starting `- [ ]`, because the engines that run tickets
  read criteria line by line
- every decision, constraint and ticket criterion names its source
- every criterion can fail: some input at its seam separates a right build from a wrong one,
  with a variation of the seam named where the default values hide the difference
- every pointer resolves at the base commit and carries no line number
- what a blocker will deliver is named by its contract, since it does not exist yet, and a
  criterion or decision of that blocker forces it
- every ticket still fits the size rule of step 3, with its ticket criteria counted; one that
  does not is recut and shown to the human
- the cold read is closed, as its reference defines
- the human has answered the after-approval message, if anything changed since they approved

## 6. Publish

Publishing makes the tickets visible to others and to any agent polling the tracker. Give the
human the drafts folder and ask for a yes. Their edits to the files are part of the tickets.

On a yes, publish in dependency order, so each `## Blocked by` holds real identifiers:

- **GitHub, GitLab and other trackers**: as the tracker doc says, create the issue from its
  file, make it a sub-issue of the spec, and add a native blocking edge for each blocker where
  the tracker has them. Keep `## Parent` and `## Blocked by` in the body as well: some engines
  read the links and some read the body.
- **Local markdown**: follow [references/local-markdown.md](references/local-markdown.md).
- **Label**: `ready-for-agent`, or `ready-for-human` for a human slice, using the strings in
  `triage-labels.md`. A held ticket gets neither.
- **Answered gaps**: post one comment on the spec headed `Decided while cutting`. For each
  answer, give the question, the answer, the ticket that carries it, and whether the human gave
  it or accepted your recommendation. The comment is the record that an open question of the
  spec is now answered: the spec's body, state and labels stay as they are.

Then read every ticket back from the tracker and compare: the body equals its draft, the parent
is the spec, the label is right, and the edges match the cut. Fix what differs and read it back
again. If a run stops halfway, run the skill again: step 1 finds the published tickets as owners
and cuts only what is left.

Done when the read-back matches for every ticket.

## 7. Hand off

Tell the human:

- each ticket: its link or path, title and label
- the **frontier**: the tickets with no open blocker, which can start now
- the human tickets, and what each one needs from them
- the held tickets, each with its open question and `/refine-ticket <n>` to release it once
  answered
- what the gate cannot prove: the `By reading` lines of the tickets, gathered
- the next command, when the spec is an issue: `/do-spec <N>` runs the whole spec, and
  `/implement-ticket <n>` runs one ticket
