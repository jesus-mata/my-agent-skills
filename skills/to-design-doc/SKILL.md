---
name: to-design-doc
description: Turns the grilling in the current conversation into a design doc that reviewers can weigh in on, then folds their feedback in until it is Accepted and ready for /create-spec.
argument-hint: "[design-doc.md | context-file...]"
disable-model-invocation: true
---

# To Design Doc

A design doc is the **proposal** between a grilling and a spec. It shows reviewers the design,
names the decisions that are theirs to weigh in on, and once Accepted it is the only thing the
`/create-spec` session reads. This skill **synthesizes**: every statement in the doc traces to
something the human decided, a context file, or the codebase. What has no source is a **gap**,
and a gap is written down as a gap.

## Pick the pass

- An argument names an existing file whose header carries a `**Status:**` of In review, Accepted
  or Abandoned → **review pass**. Follow [references/review-pass.md](references/review-pass.md)
  in place of the steps below.
- Otherwise → **first pass**, the steps below. Path arguments are **context files** (a spike
  report, a grilling transcript, a prior doc): read each in full.

The first pass needs decisions the human made, in the conversation or in a context file. A spike
report holds recommendations, which are not decisions. With none to work from, stop and name the
command that produces them: `/grilling` (`/mattpocock-skills:grilling`).

## Statuses

Each decision carries one:

- **Decided**: settled. Reviewers are informed, not asked.
- **Proposed**: the human's choice, awaiting reviewer sign-off.
- **Open**: unresolved. Its options are still live.

The doc carries one: **In review**, **Accepted** or **Abandoned**. Every first pass ends In
review; the review pass sets the other two.

## 1. Inventory the design tree

Walk the grilling from its first question to its last and build the inventory:

- **Decisions**: choices where a real alternative was weighed, or that are hard to reverse. For
  each one, what was chosen, the forces that made it a question, each option that lost and why,
  the cost accepted with the choice, the decisions it depends on, and whether it is easy or hard
  to reverse. The human's answer is the decision, including where it overrode the recommended
  one. **Hard to reverse** means undoing it later migrates data, breaks a contract someone else
  depends on, or rewrites more than the module it lives in.
- **Smaller decisions**: easy-to-reverse choices with no alternative weighed. One line each.
- **Section answers**: answers that fill a template section instead of choosing between
  options: who the actors are, the testing approach, what is out of scope. Each lives in its
  section and nowhere else.
- **Gaps**: branches the grilling left unresolved, and every section of
  [references/template.md](references/template.md) that nothing in the conversation or the
  context files can fill.
- **Unknowns**: holes you notice yourself that the grilling never raised, such as a failure
  mode, a missing state or an unstated assumption. They go under "Risks and unknowns" as
  questions, and the doc can be Accepted with them standing.

Done when every question of the grilling maps to exactly one inventory entry, and every template
section has either a source or a gap.

## 2. Classify and confirm

Give each decision its default status: hard to reverse → Proposed, easy to reverse → Decided,
unresolved → Open. Show the human the whole inventory as one numbered list (title, status,
reversibility), then the gaps. In the same message, ask who the reviewers are and the decide-by
date, unless the conversation already gives them. This is one round, not a grilling.

Done when the human has confirmed or corrected the list. Reviewers or a date they did not give
are left out of the header.

## 3. Write the doc

Write one file, `docs/design/<YYYY-MM-DD>-<slug>.md`, or use the repo's existing design-doc
folder if it has one. Fill [references/template.md](references/template.md) section by section,
and write each decision from [references/decision-block.md](references/decision-block.md).

Check what the Context section says about the current system against the code. Use the project's
glossary terms (`CONTEXT.md`, `GLOSSARY.md`) and link each ADR the design touches. A claim you
could not check stays in the doc as the source states it, and you list it in the hand-off.

The doc is a 10–15 minute read, about 2,500 words. Past that, finish it, then tell the human the
word count and where the design could split in two.

Done when:

- every inventory entry appears exactly once: a decision as a block, a smaller decision as a
  row, a section answer in its section, an unknown under "Risks and unknowns"
- every gap appears as an Open decision or as a `Not yet discussed` marker
- "Decisions needed" lists every Proposed decision, every Open decision and every marker, and
  nothing else
- every claim about the current system matches the code, or is on your list for the hand-off

## 4. Hand off

The file stays uncommitted: committing and sharing it are the human's. Tell them:

- the path, and how many decisions are Proposed, how many are Open, and how many markers remain
- the claims about the current system you could not check against the code
- the unknowns you raised, so they can take the ones that matter back to `/grilling`
- the command for when the reviewers have answered: `/to-design-doc <path>`, with the feedback
  pasted in or a PR/MR reference
