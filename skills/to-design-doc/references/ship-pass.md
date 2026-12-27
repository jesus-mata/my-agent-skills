# Ship pass

Turns an Accepted design doc into a record of what was built, and folds what lasts into
`ARCHITECTURE.md`. Run it on the branch that holds the build, before it merges, so the
architecture doc changes in the same PR as the architecture.

A doc that is still In review has unsettled decisions: say which, and follow
[review-pass.md](review-pass.md) first. An Implemented, Superseded or Abandoned doc is frozen: say
so, and name the first pass as the way to propose a further change.

## 1. Compare the doc with the build

Read the doc in full, then the code. Check each decision, constraint, contract, building block,
failure behaviour and test the doc promises. Where the build differs, ask the author which is right.
Where the build meets a case the doc never decided, and the outcome changes behaviour, stored data,
security or a contract, ask what should happen:

- **The build is right** → the doc changes to match, with the review note from
  [decision-block.md](decision-block.md).
- **The doc is right** → it is a defect in the build. List it in the hand-off; the doc stays
  Accepted until it is fixed.
- **The doc does not decide it** → the author's answer goes into the doc, with a review note. If
  the build does something else, that is a defect too.

A change to the doc ripples as step 2 of [review-pass.md](review-pass.md) says, "Testing approach"
included. Once the author has fixed the defects, run this step again over every item, not only the
ones that failed.

Done when every one of those items matches the code or is on the list of defects, and the author has
ruled on every difference and every undecided case you found, the harmless-looking ones included. A
ruling may be to accept the risk; anything left as a question keeps the doc Accepted.

## 2. Freeze the doc

With no defects left, the header becomes `**Status:** Implemented` with
`**Implemented:** <YYYY-MM-DD>`. If the header names a doc under "Supersedes", that doc's status
becomes `Superseded by <link>`. From here a further change gets a new design doc.

## 3. Update ARCHITECTURE.md

Only once step 2 has set the doc to Implemented. While a defect stands, leave the file as it is and
go to step 4.

It says what is true of the system **now**, for an agent about to change it. A stale one does
more harm than none, so it holds only what changes slowly.

- **The repo has one** (at the root, or per app in a monorepo) → keep its shape. Edit only what
  this design changed: replace the statements it made false, and add the new ones.
- **The repo has none** → offer to create it from the skeleton below. Recommend against it for a
  throwaway project, or one small enough to read in a few minutes. On a no, skip to step 4.

Skeleton, one to two pages:

```markdown
# Architecture

<What the system is for and the shape of it, in one paragraph. A system context diagram.>

## Building blocks

<One row per block: responsibility, data it owns, interface. Names, not file links.>

## Invariants

<Numbered `I1…`. What always holds, above all what is deliberately absent and so cannot be seen
in the code: "Nothing outside `billing` writes to the invoices table; call its service.">

## Shared rules

<What every block does the same way.>

## Stack

<Each choice, with the reason.>

## Decisions

<Links to the ADRs and the design docs.>
```

A feature's own detail stays in its design doc. File trees, commands and anything one look at the
repo shows stay out.

An agent finds the file through its pointer. If `CLAUDE.md` or `AGENTS.md` does not mention it,
show the author this line and add it on a yes: "Before changing a module boundary, a contract or
stored data, read `ARCHITECTURE.md`, and update it in the same PR."

Done when every statement in the parts you touched matches the code, and nothing this design
replaced is still described as current.

## 4. Hand off

The files stay uncommitted. Tell the author what changed in each, the defects from step 1, and
the statements in `ARCHITECTURE.md` outside this design that you noticed are out of date.
