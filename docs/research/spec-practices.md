# Spec practices

Research notes for the `create-spec` skill. It turns an Accepted design doc, a wayfinder map or a
conversation into a spec, published as one tracker issue. `/to-tickets` then cuts that issue
into vertical-slice tickets, and autonomous agents build, review and E2E-test against it.

Researched 2026-11-26 by a research subagent reading the sources linked below. The claims are
its findings; I have not re-read each source myself.

- **[second-hand]** marks claims known only from a search summary, not from a fetched source.
- **Rec:** marks a choice made for the skill, as opposed to evidence.

---

## Why a new skill

`create-spec` replaces `/mattpocock-skills:to-spec` (v1.3.1) in this repo's pipeline. Problems
found in the upstream skill, by severity:

| Severity | Problem | Fix in `create-spec` |
| --- | --- | --- |
| Critical | It asks for "A LONG… extremely extensive" list of user stories but never forbids invention, while its own docs call an unsourced line a defect. | Every line traces to a source; gaps become `[NEEDS CLARIFICATION]`. |
| Critical | No acceptance criteria, though kagwa, `run-review`'s Spec axis and the spec-level E2E need them. | `- [ ]` Given/When/Then criteria with `AC` ids tied to a story or invariant. |
| High | Labels the parent spec `ready-for-agent`, so AFK pollers build the whole spec as one ticket (the upstream docs call this the most-reported problem). | A `spec` label. |
| High | Reads only the conversation, though `to-design-doc` hands it an Accepted doc. | Takes a design-doc path or an issue; refuses a doc that is not Accepted. |
| High | The documented `/to-spec #<map_issue>` form is not handled in the skill body. | Issue argument, including a wayfinder map's resolved children. |
| High | Publishes without showing the draft. | One confirmation round, then a yes on the written file. |
| Medium | "Do NOT interview" contradicts "check the seams with the user". | The single confirmation round. |
| Medium | No local copy; `/to-tickets` can truncate a long issue. | An uncommitted copy in `docs/specs/`. |
| Medium | No duplicate search; ADRs followed but never cited. | Overlap search; References and Constraints sections. |
| Medium | User stories fit refactors badly. | Invariants in their place. |
| Medium | No completion criteria before publishing. | A "Done when" list on every step. |
| Low | "What makes a good test" is boilerplate in every spec; seams have no format. | A seams table, prior art and a Gate block. |

## Per-source findings

**GitHub Spec Kit**
- [spec template](https://raw.githubusercontent.com/github/spec-kit/main/templates/spec-template.md):
  user stories with a priority, a "why this priority", an independent test, and Given/When/Then
  acceptance scenarios; edge cases; `FR-001` requirements; key entities; measurable success
  criteria `SC-001`; assumptions. Unknowns are marked inline as `[NEEDS CLARIFICATION: …]`.
- [spec-driven.md](https://raw.githubusercontent.com/github/spec-kit/main/spec-driven.md): the
  spec states what and why, never how. Its review checklist requires that no
  `[NEEDS CLARIFICATION]` remains, requirements are testable, success criteria are measurable,
  and no speculative features creep in.
- [/clarify](https://github.com/github/spec-kit/blob/main/templates/commands/clarify.md): at most
  five questions, each with a recommended option, logged as `Q → A`.
- [/checklist](https://github.com/github/spec-kit/blob/main/templates/commands/checklist.md):
  "unit tests for English", checking completeness, clarity, consistency, measurability and
  coverage.
- [tasks template](https://raw.githubusercontent.com/github/spec-kit/main/templates/tasks-template.md):
  every task carries a `[US1]` label tracing it to its story; delivery is MVP-first.

**AWS Kiro** ([specs](https://kiro.dev/docs/specs/), [feature specs](https://kiro.dev/docs/specs/feature-specs/), [best practices](https://kiro.dev/docs/specs/best-practices/))
- `requirements.md` (user stories and EARS criteria), `design.md`, then `tasks.md` as a
  dependency graph run in waves.
- Bugfix specs state unchanged behaviour with "SHALL CONTINUE TO".
- One spec per feature, and a gap check before design.

**EARS** ([Mavin](https://alistairmavin.com/ears/)): `While <pre>, when <trigger>, the <system>
shall <response>`, in six patterns, including If/Then for unwanted behaviour.

**Anthropic, Claude Code** ([best practices](https://code.claude.com/docs/en/best-practices))
- Interview until you could write the spec, then build from it in a fresh session.
- Give the agent a check it can run that passes or fails, and ask for the evidence.
- Have a subagent review the diff against the spec.

**Addy Osmani** ([good-spec](https://addyosmani.com/blog/good-spec/)): commands, testing and
boundaries (Always / Ask first / Never) in the spec; beware the "curse of instructions"; size the
spec to the task.

**Birgitta Böckeler on martinfowler.com** ([SDD tools](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html))
- Specs come in three levels: spec-first, spec-anchored and spec-as-source.
- Pitfalls she observed:
  - a heavy workflow for small changes
  - markdown that takes longer to review than the code
  - agents that ignore specs or over-apply them
  - no strategy for keeping specs up to date

[Thoughtworks Radar](https://www.thoughtworks.com/radar/techniques/spec-driven-development) also
warns of long specs that are hard to review.

**Eisele, O'Reilly** ([right amount of spec](https://www.oreilly.com/radar/the-right-amount-of-spec-for-agentic-development/))
- A spec carries goals, non-goals, assumptions, examples, acceptance criteria, edge cases and
  open questions.
- Every handoff between agents needs a contract.
- Two live specs cause drift, because agents try to obey both.

**Classic PRD and design-doc practice**
- [Google design docs](https://www.industrialempathy.com/posts/design-docs-at-google/): non-goals
  are not negated goals; include cross-cutting concerns.
- [Atlassian PRD](https://www.atlassian.com/software/confluence/templates/product-requirements-document):
  success metrics, assumptions, requirements linked to issues, open questions, out of scope.
- [Given/When/Then](https://martinfowler.com/bliki/GivenWhenThen.html).
- **[second-hand]** Rollout and rollback sections appear only in vendor PRD templates.

**User stories**
- [INVEST](https://xp123.com/invest-in-good-stories-and-smart-tasks/): stories should be small
  and testable, and slice vertically.
- [Job stories](https://www.intercom.com/blog/using-job-stories-design-features-ui-ux/) frame the
  situation instead of a persona.
- [Thoughtworks](https://www.thoughtworks.com/insights/blog/agile-project-management/there-is-no-such-thing-as-tech-task)
  discourages "As a developer" stories for technical work.

## Where the sources disagree

- **What only, or how too.** Spec Kit bans "how" from the spec; Kiro and Osmani include
  architecture and commands.
  **Rec:** keep implementation decisions and seams, since `/to-tickets` and the reviewers need
  them, but cite the design doc instead of restating its rationale.
- **Living or disposable.** Spec Kit and Osmani keep the spec living; upstream `to-spec` treats it
  as a snapshot.
  **Rec:** a snapshot. ADRs and the glossary are the documents that last.
- **Detail.** The Spec Kit and Kiro templates are exhaustive, while Böckeler, Thoughtworks and
  Osmani warn about the review burden.
  **Rec:** a section with no source reads `None.`; the number of stories is the number the
  sources support.
- **Criteria grammar.** EARS or Given/When/Then.
  **Rec:** Given/When/Then as `- [ ]` checkboxes, which kagwa already parses.
- **Technical stories.** Sources disagree on whether they are an anti-pattern.
  **Rec:** use invariants for work that changes no user-visible behaviour.

## Not adopted

- **Priorities on stories (P1, P2).** The sources behind a spec rarely state a priority, so the
  agent would have to invent one. `/to-tickets` orders the work by its blocking edges.
- **A separate edge-cases section.** An edge case with a decided behaviour is an acceptance
  criterion; one without a decided behaviour is a gap.
- **Always / Ask first / Never tiers.** They become the Constraints section, filled only from
  sources.
- **Measurable success criteria (`SC-001`).** Kept only as non-functional requirements a source
  states, since product metrics are rarely decided by the time the spec is written.
