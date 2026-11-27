# Spec template

Copy everything below the line into the spec and replace every `<...>`. Keep the headings in this
order: `/cut-tickets`, reviewers and E2E agents all find things by heading.

The spec has three readers: `/cut-tickets`, which cuts it into tickets; the agents that build and
review each ticket; and the E2E run that checks the whole spec. None of them was in the
conversation, so:

- Write about the system and what was decided, never about the conversation.
- Give each fact one home, and cite it by id (`US-2`, `AC-4`, `D-3`) from other sections.
- Name modules, interfaces, contracts and schema in prose. File paths and code go stale, so leave
  them out. The one exception is a prototype snippet that pins a decision more precisely than
  prose can (a state machine, a reducer, a schema, a type shape). Trim it to the lines that carry
  the decision, and note that it came from a prototype.
- A section the sources leave empty keeps its heading and reads `None.` Two exceptions: keep
  User stories, Invariants or both, whichever apply (both when a change adds behaviour and must
  also preserve some), and leave Rollout and migration out unless data or a contract changes.

---

# <What is being built or changed>

**Source:** <the design doc, linked; the issue `#N`; or "conversation of YYYY-MM-DD"> · **Date:** <YYYY-MM-DD> · **Issue:** <added once published>

## Problem statement

<The problem from the point of view of the people who have it: what they cannot do today, and
what that costs them.>

## Solution

<The solution from their point of view, in one or two paragraphs.>

## User stories

<One line per story. Number them in the order a person meets them.>

- **US-1**: As a <actor>, I want <capability>, so that <benefit>.

## Invariants

<Use this in place of User stories when the work changes no behaviour a user sees. Each line is
behaviour that must still hold once the change ships.>

- **INV-1**: <behaviour that stays the same, stated so a test can check it>

## Acceptance criteria

<Grouped by story or invariant, in their order. Each criterion can be checked at a seam named in
Testing decisions. Edge cases and failure modes with a decided behaviour belong here.>

- [ ] **AC-1** (US-1): Given <precondition>, when <action>, then <observable result>.
- [ ] **AC-2** (US-1): Given <precondition>, when <a failure>, then <observable result>.

## Non-functional requirements

<Only the ones a source states: performance, security, privacy, observability, accessibility.
Each one is measurable.>

- **NFR-1**: <requirement, with its number and the condition under which it holds>

## Implementation decisions

<One entry per decision. A design-doc decision cites its id and keeps its rationale in the doc.>

- **D-1**: <the decision: the module, the interface, the contract, the schema change>. <One line
  on why, or "(design doc D3)".>

## Testing decisions

| Seam | Exercises | New or existing |
| --- | --- | --- |
| <the seam> | <AC-1 to AC-4> | <existing / new, and why a new one is needed> |

**Prior art:** <existing tests the new ones should look like, named by module or suite>

## Gate

<The commands every ticket must pass, taken from the repo's build files. `herdr-spec-engine`
reads the first fenced block under this heading.>

```sh
<command>
```

## Constraints

<What the implementation must respect: the ADRs it touches, contracts that must not break, and
anything the human ruled out for the implementation. A contradiction with an ADR is flagged here,
following `docs/agents/domain.md`.>

## Rollout and migration

<Only when data or a contract changes: the order of deployment, how existing data moves, and how
to roll back.>

## Out of scope

<Each thing that was deliberately excluded, with the reason.>

## Assumptions and dependencies

<What the spec takes as true without checking it, and the external work or systems it waits on.>

## Open questions

<Gaps the human deferred, each with the reason it can wait.>

- **Q-1**: <question>. Can wait because <reason>.

## References

- <the design doc, the map issue, spikes and prototypes, and each ADR the spec touches, linked>
