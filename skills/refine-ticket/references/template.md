# The ticket format, section by section

Contents: [Template](#the-template) · [What to build](#what-to-build) ·
[Acceptance criteria](#acceptance-criteria) · [Out of scope](#out-of-scope) · [Blocked by](#blocked-by) · [Trailer](#trailer) ·
[Worked example](#worked-example)

## The template

The format is `/cut-tickets`'. Read [its template](../../cut-tickets/references/template.md) for the
headings, their order and the rules of each section: Parent, What to build, Acceptance criteria,
Decisions and constraints, Code pointers, Verification, Out of scope, Blocked by. This file adds what
changes when a ticket is refined instead of cut from a spec.

A ticket with no parent spec:

- omits `## Parent`
- has criteria with no `AC-n` ids, since no spec states them
- cites each decision as settled by the user in phase 6, or as what the code already implies
- takes its gate from the repo's build files, and its seam and prior art from phase 3

File paths appear only under Code pointers, beside the symbol they locate, and never with a line
number: lines move with every commit. A snippet belongs in a ticket only when it pins a decision more
precisely than prose can — a state machine, a schema, a type shape, a result table from a
reproduction — trimmed to the decision-rich part.

## What to build

Open with the behaviour, in one paragraph, from outside the system: what someone does, what happens
now, what should happen instead. If the reader stops after that paragraph they should still know
what "done" looks like.

Then the analysis the original ticket carried, as `###` subsections. The one that usually earns its
place:

- **Why it fails, precisely.** The verified mechanism from the falsification phase — including the
  condition that makes it fire, which is the part unverified tickets get wrong. If a claim was
  corrected, this is where the corrected version lives.

Give the *why* behind non-obvious constraints: "the sweep must not take new locks, because it runs over
every tenant on a timer" lets the implementer reason about cases you didn't foresee.

## Acceptance criteria

Each criterion is a behaviour someone can observe, not an implementation to perform.

- Implementation: `[ ] Use FOR UPDATE when re-reading the row`
- Behaviour: `[ ] The re-read returns the row even when the update changed no values`

The second survives a different-but-correct implementation and names the exact broken case; the first
gets ticked by someone who never reproduced the bug. Use the glossary's canonical terms here too.

Aim for criteria that cover, in whatever order fits:

- The behaviour that was broken, in the specific condition that breaks it
- The behaviour that must **not** change — regressions are what reviewers forget to ask for
- The error path, when the ticket touches one: what the user is told when it can't be done
- What proves it — if the mechanism is subtle, say what kind of test settles it and why a weaker one
  doesn't. "A double returning null isn't enough here: what's under test is the engine's semantics,
  not the service's contract."
- The project's own bar for green (the suite, the typecheck) when the change is risky

## Out of scope

What is deliberately left out, with the reason. Without it the implementer either widens the ticket
or worries they missed something. "Not necessary for the user to stop seeing X" is a complete reason.

## Blocked by

A blocking edge means the work genuinely cannot start, not that two tickets are related. An open PR
where the described code lives is a judgement call — often the ticket can be built on that branch,
which makes it unblocked with a note rather than blocked. Ask rather than assume.

## Trailer

Keep the provenance in two or three lines after a rule: where the ticket was found, and — when the
falsification phase changed something — that the mechanism was corrected against the original
report and how it was checked. Someone who read the old body needs a reason to re-read it.

---

# Worked example

A ticket claimed a 500 came from a transaction's read view being fixed before another transaction
committed the row, so the re-read couldn't see it.

Reproducing it against the real database showed the explanation was wrong in general: the engine
documents that a transaction which *updates* rows committed by another does see them, and a two-
session repro confirmed the re-read returned the row. The 500 was real, but it needed one more
condition the ticket never mentioned — the update had to change **no values**, so the engine never
re-versioned the row and it stayed outside the read view.

That correction changed the ticket in three ways, and it is the shape to aim for:

1. **The reproduction instructions inverted.** The ticket's motivating scenario — two operators at
   once, typing different addresses — is precisely the case that does *not* fail. The one that does
   is a double submit with an identical body.
2. **The acceptance criteria moved** onto the real condition: "the re-read returns the row also when
   the rewrite changed no values — the only case that fails today."
3. **One proposed option stopped being a guess.** The blocking-read fix was observed working in the
   broken scenario, so the ticket states it as verified rather than proposed.

The two-line result table from the repro went into the body, because it pins the condition in a way
prose kept blurring — the permitted exception to "no snippets".
