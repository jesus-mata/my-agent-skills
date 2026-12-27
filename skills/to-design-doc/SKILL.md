---
name: to-design-doc
description: Turns the grilling in the current conversation into a design doc for a new system, an architecture change or a small direct build, iterates on it with you until it is Accepted, and folds what shipped into ARCHITECTURE.md.
argument-hint: "[design-doc.md | context-file...]"
disable-model-invocation: true
---

# To Design Doc

A design doc is the **proposal** between a grilling and the build. Its **author** (the human
running this skill) iterates on it until the design is final. Then an agent that was in none of
those conversations works from it: the `/create-spec` session for large work, the implementing
agent itself for small work.

This skill **synthesizes**: every statement in the doc traces to something the human decided, a
context file, or the codebase. What has no source is a **gap**, and a gap is written down as a
gap.

## Pick the pass

An argument that names a file with a `**Status:**` header is a design doc. Any other path is a
**context file** (a spike report, a grilling transcript, a prior doc): read each in full.

- A design doc whose design is now built, on a branch or merged → **ship pass**. Follow
  [references/ship-pass.md](references/ship-pass.md) in place of the steps below.
- Any other design doc → **review pass**. Follow
  [references/review-pass.md](references/review-pass.md) in place of the steps below.
- No design doc → **first pass**, the steps below.

The first pass needs decisions the human made, in the conversation or in a context file. A spike
report holds recommendations, which are not decisions. With none to work from, stop and name the
command that produces them: `/grilling` (`/mattpocock-skills:grilling`).

## Profiles

The profile sets which sections the doc has and how long it may run.

| Profile | When | Limit |
| --- | --- | --- |
| **New system** | There is no existing architecture to respect | 4,000 words |
| **Change** | It adds to or alters an existing system | 2,500 words |
| **Direct** | One session can build it, and no decision in it is hard to reverse. The implementing agent reads this doc and no spec. | 800 words |

Work whose diff fits in one sentence needs no doc: say so and stop.

## Statuses

Each decision carries one:

- **Decided**: settled.
- **Proposed**: chosen, but hard to reverse, so it waits for a deliberate sign-off on the written
  doc: the author's, or a reviewer's when the doc has reviewers.
- **Open**: unresolved. Its options are still live.

The doc carries one: **In review**, **Accepted**, **Implemented**, **Superseded** or
**Abandoned**. Every first pass ends In review.

## 1. Inventory the design tree

Read the repo's `ARCHITECTURE.md`, if it has one, and the glossary and ADRs for the area. Then
walk the grilling from its first question to its last and build the inventory:

- **Decisions**: choices where a real alternative was weighed, or that are hard to reverse. For
  each one, what was chosen, the forces that made it a question, each option that lost and why,
  the cost accepted with the choice, the decisions it depends on, and whether it is easy or hard
  to reverse. The human's answer is the decision, including where it overrode the recommended
  one. **Hard to reverse** means undoing it a month after it ships migrates data, breaks clients
  the author cannot update, or rewrites more than the module it lives in.
- **Smaller decisions**: easy-to-reverse choices with no alternative weighed, that an implementer
  might otherwise make differently. One line each.
- **Constraints**: limits the implementation must respect and behaviour that must keep holding,
  whether the human stated them or the code, an ADR or `ARCHITECTURE.md` imposes them. List only
  the ones that bind this work; each extra one makes the build harder to get right.
- **Section answers**: answers that fill a template section instead of choosing between
  options: who the actors are, the testing approach, what is out of scope. Each lives in its
  section and nowhere else.
- **Gaps**: branches the grilling left unresolved, and every section the profile calls for in
  [references/template.md](references/template.md) that no source can fill.
- **Unknowns**: holes you notice yourself that no section above covers, such as a missing state
  or an unstated assumption. Ask of each one: would its answer change scope, stored data, security
  or a contract? If it would, it is a gap, and with no section of its own its marker goes under
  "Proposed design". If not, it goes under "Risks and unknowns" as a question, and the doc can be
  Accepted with it standing.

Pick the profile, then run the template's section table: each conditional section is in when its
trigger fires, and otherwise goes on the "Not applicable" line.

Done when every question of the grilling maps to exactly one inventory entry, and every section
the profile calls for has either a source or a gap.

## 2. Classify and confirm

Give each decision its default status: hard to reverse → Proposed, easy to reverse → Decided,
unresolved → Open. Show the human, in one message:

1. the profile, and the conditional sections that are in, each with its trigger
2. the decisions as one numbered list (title, status, reversibility)
3. the constraints
4. the gaps, each as a question they can answer now

This is one round, not a grilling. An answered gap becomes a source; an unanswered one stays a
gap.

Done when the human has confirmed or corrected the lists. If they told you to go ahead without
checking, the defaults stand: skip the message, and put its profile, statuses and gaps in the
hand-off for them to correct there.

## 3. Write the doc

Write one file, `docs/design/<YYYY-MM-DD>-<slug>.md`, or use the repo's existing design-doc
folder if it has one. Fill [references/template.md](references/template.md) section by section,
and write each decision from [references/decision-block.md](references/decision-block.md).

Check what the doc says about the current system against the code. Use the project's glossary
terms (`CONTEXT.md`, `GLOSSARY.md`) and link each ADR the design touches. A claim you could not
check stays in the doc as the source states it, and you list it in the hand-off.

Past the profile's limit, finish the doc, then tell the human the word count and where the design
could split in two.

Done when:

- every inventory entry appears exactly once: a decision as a block, a smaller decision as a
  row, a constraint as a `C` line, a section answer in its section, an unknown under "Risks and
  unknowns"
- every gap appears as an Open decision or as a `Not yet discussed` marker
- "Decisions needed" lists every Proposed decision, every Open decision and every marker, and
  nothing else
- every section the template's table puts in is in the doc, and every conditional one that is out
  is on the "Not applicable" line
- every claim about the current system matches the code, or is on your list for the hand-off

## 4. Hand off

The file stays uncommitted: committing and sharing it are the human's. Tell them:

- the path, the profile, and how many decisions are Proposed, how many are Open, and how many
  markers remain, with each marker as a question they can answer
- the claims about the current system you could not check against the code
- each rule, reason or behaviour in the doc that you inferred and no source states, so they can
  confirm it or strike it
- the unknowns you raised, so they can take the ones that matter back to `/grilling`
- how to iterate: edit the doc or leave notes in it, or collect a reviewer's feedback, then run
  `/to-design-doc <path>`. The same command accepts the doc once nothing is open.
