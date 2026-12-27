---
name: create-spec
description: Turns an Accepted design doc, a wayfinder map or the decisions in the current conversation into a spec with traceable Given/When/Then acceptance criteria, and publishes it to the issue tracker under the `spec` label, ready for /cut-tickets.
argument-hint: "[design-doc.md | #issue]"
disable-model-invocation: true
---

# Create Spec

A spec is the **decision record** for work too big for one session. It says what will be built,
the criteria that prove it was built, and the seams where it is tested. `/cut-tickets` cuts it
into tickets, and agents build, review and E2E-test against it. It records decisions and makes
none: this skill **synthesizes**.

Every line of the spec traces to a **source**:

- what the human decided, in this conversation or in a context file
- an Accepted design doc, or the issue passed as the argument
- an ADR or the glossary
- the code

Anything that has no source is a **gap**. A gap stays visible as
`[NEEDS CLARIFICATION: <question>]` until the human answers it. A plausible line that fills a
section is a defect, however reasonable it sounds.

## 1. Gather the sources

Read `docs/agents/issue-tracker.md` and `docs/agents/domain.md`. If either is missing, stop and
tell the human to run `/setup-matt-pocock-skills` (`/mattpocock-skills:setup-matt-pocock-skills`).

Then take the input from the argument:

- **A path to a design doc** → read it in full. Its `**Status:**` must be Accepted. If it is In
  review, stop and name `/to-design-doc <path>`. If it is Implemented or Superseded, stop: the doc
  is frozen, and a further change starts with a new design doc from `/to-design-doc`. If it is
  Abandoned, stop and say the design was dropped. The doc is the main source, and the conversation
  adds only what the human says in this session. Map its sections with the table below.
- **An issue (`#N` or a URL)** → read its body and comments, as the tracker doc says. For a
  wayfinder map, also read the answer of each resolved child ticket.
- **No argument** → the decisions in this conversation. If there are none, stop and name
  `/grilling` (`/mattpocock-skills:grilling`) or `/to-design-doc`.

| Design doc section | Goes to |
| --- | --- |
| Summary, Context | Problem statement, Solution |
| Goals | Acceptance criteria and Non-functional requirements, once each goal is stated as observable behaviour |
| Non-goals | Out of scope |
| Who it serves | User stories |
| Constraints and invariants | Constraints; behaviour that must keep holding → Invariants. Each cites its C-id |
| Quality scenarios, Operations | Non-functional requirements |
| Proposed design (building blocks, data, contracts, stack, shared rules, deployment) | Implementation decisions |
| Failure behaviour | Acceptance criteria |
| Security | Acceptance criteria when the control can be observed at a seam; else Non-functional requirements |
| Compatibility and rollout, Build order | Rollout and migration |
| Decisions, Smaller decisions | Implementation decisions, each citing its D-id |
| Testing approach | Testing decisions |
| Acceptance criteria (a Direct doc) | Acceptance criteria |
| Risks and unknowns | Assumptions and dependencies for an accepted risk, and a constraint or criterion it affects cites it there; else Open questions, or gaps when an acceptance criterion depends on them |

Next, read the glossary and the ADRs for the area, following `domain.md`. Explore the code until
you can name the modules the change touches, the existing seams, the tests that serve as prior
art, and the commands that build and test the repo.

Finally, search the tracker's open issues using the feature's key nouns, and note any that
overlap.

Done when every source has been read in full, and you can name the modules, the seams, the prior
art and the gate commands.

## 2. Inventory

Sort what the sources hold into the sections of [references/template.md](references/template.md):

- **User stories**: one story for each actor and capability that a source names. Write as many
  as the sources support.
- **Invariants** take the place of stories when the work changes no behaviour a user sees, as in
  a refactor, a module boundary or infra work. An invariant is behaviour that must still hold
  afterwards.
- **Acceptance criteria**: each one is a behaviour the sources decided, observable at a seam and
  written as Given/When/Then. An edge case or failure mode with a decided behaviour is a
  criterion. One whose behaviour nobody decided is a gap.
- **Implementation decisions**, **non-functional requirements**, **constraints**,
  **assumptions**, **out of scope**: what the sources state, nothing more.
- **Seams**: the seams the sources name, each at the highest point that exercises its
  criteria. Existing seams come before new ones, and fewer seams are better; one is ideal. If
  a criterion has no seam that a source names, raise it as a gap with your recommended seam;
  don't add a seam of your own.
- **Gaps**: every branch the sources left open, and every criterion or seam that needs a value
  the sources never gave (a limit, an error response, an actor).

Done when every decision in the sources has exactly one home, and every story or invariant has
at least one criterion.

## 3. Confirm in one round

Show the human, in one message:

1. the seams, as the table in the template
2. the stories or invariants, with their criteria as one-line titles and ids
3. out of scope
4. every gap as a numbered question, with a recommended answer where a source points to one
5. the overlapping issues you found

Ask them to correct the list and answer the gaps. This is a single round, not a grilling.

An answered gap becomes a source. If the human defers a gap, it moves to Open questions with the
reason it can wait. A gap that a criterion or a seam depends on cannot be deferred; it needs an
answer before the spec is written. It depends on one when its "then" cannot be checked without the
answer.

Done when the human has confirmed the seams and every gap is answered or deferred.

## 4. Write

Fill [references/template.md](references/template.md) section by section:

- With a local-markdown tracker, the spec is `.scratch/<feature-slug>/spec.md`.
- Otherwise, write the local copy to `docs/specs/<YYYY-MM-DD>-<slug>.md`, or to the repo's
  existing specs folder. The local copy is what keeps a long spec readable for `/cut-tickets`.

A gap you find while writing gets the same test. When a criterion, a seam or what the
gate runs depends on it, stop and ask. Otherwise it goes under Open questions, never only in the
hand-off, which `/cut-tickets` does not read.

Use the glossary's terms. Flag any contradiction with an ADR the way `domain.md` says.

Done when all of these hold:

- every criterion is a `- [ ]` Given/When/Then item that names its story or invariant, and its
  "then" can be observed at a seam in the Testing decisions table
- every story and invariant has at least one criterion
- no criterion depends on an open question
- every line traces to a source, and no `[NEEDS CLARIFICATION]` remains
- every Out of scope entry came from a source
- implementation decisions cite the design doc's D-ids instead of restating its rationale
- file paths and code appear only under the prototype exception in the template

## 5. Publish

Publishing makes the spec visible to others. Give the human the path, with every open question
they have not seen yet, and ask for a yes. A yes given before those questions came up does not cover
them. Their edits to the file are part of the spec.

On a yes, publish the file as the tracker doc says:

- **GitHub**:
  1. If `gh label list --search spec` does not show it, create the label:
     `gh label create spec --color 5319E7 --description "Decision record, split into tickets by /cut-tickets"`.
  2. `gh issue create --title "<title>" --body-file <path> --label spec`.
- **GitLab**: the same steps with `glab label create` and `glab issue create --label spec`,
  passing the file as the description.
- **Local markdown**: the file is already in place. Add a `Status: spec` line near the top.
- **Other trackers**: follow the tracker doc, and apply the `spec` label.

The `spec` label keeps agents that poll for `ready-for-agent` from taking the whole spec as one
ticket. Add the issue reference to the local copy's header. Leave the source issue (a map or a
design-doc PR) unchanged.

Done when the issue exists with the `spec` label and the local copy names it.

## 6. Hand off

The local copy stays uncommitted: committing it is the human's call. Tell them:

- the issue link and the local copy's path
- the next command: `/cut-tickets #<N>`. Passing the issue makes each ticket a sub-issue, which
  `/do-spec` needs.
- the deferred open questions and the overlapping issues
- the decisions in the spec that are hard to reverse, as ADR candidates for `/domain-modeling`
  (`/mattpocock-skills:domain-modeling`)
