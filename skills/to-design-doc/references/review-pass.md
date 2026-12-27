# Review pass

One round of iteration on an existing design doc, and the way it gets Accepted. The feedback is
the author's own, a reviewer's, or both. A reviewer gives input; the author's word settles a
decision.

An Implemented or Superseded doc is frozen: say so, and name the first pass as the way to propose
a further change. A doc with no `**Profile:**` predates profiles: keep the sections it has, and
don't add the ones it lacks.

## 1. Collect the feedback

Read the doc in full, then every source of feedback the author gave:

- text or files in the conversation
- the doc itself: the author's notes in it, and any decision they edited by hand. A hand edit is
  the author's word, and the rest of the doc has yet to follow it. Remove each note once applied.
- a PR or MR reference: read it with `gh` or `glab`, both the conversation and the inline review
  comments, which come from separate endpoints
- a grilling held in this conversation on the doc's Open decisions

With no feedback in hand, list what is still open and ask the author about it in one message; when
nothing is open, go to step 3. If the doc is already Accepted or Abandoned, say so and ask what
they want changed before editing anything.

Done when every piece of feedback maps to a decision id, a section of the doc, or a new question.

## 2. Apply it

Each piece of feedback leads to one outcome. Block format and the review note are in
[decision-block.md](decision-block.md), and the writing rules at the top of
[template.md](template.md) apply to everything you rewrite.

| The feedback | What changes |
| --- | --- |
| The author, or the reviewer it was waiting for, signs off on a Proposed decision | Status becomes Decided. The Needed line goes. |
| A different option wins and the author agrees | Rewrite the block: the title states the new decision, the old choice joins the options that lost with the reason it lost, and the accepted costs are rewritten. The author's ruling is the sign-off, so the status is Decided. Add the review note. |
| An Open decision is settled | Rewrite it as a decided block, status Decided. Add the review note. |
| A question or a concern about an existing decision, with no position, or reviewers who disagree with no ruling from the author | Status stays. The Needed line records what was asked, by whom, and what would settle it. |
| A question from a reviewer or the author that no decision covers | A new Open decision at the next free id, with the options the feedback gives and no others. |
| An answer to a `Not yet discussed` marker | The marker is replaced by the content. |

A changed or new decision **ripples**, in both directions. Re-read each decision it depends on, from
the title to the accepted costs, and rewrite what is no longer true. Re-read every decision that
lists it under "Depends on". Where the old choice no longer holds and the feedback does not settle
the new one, that decision becomes Open. When only part of it falls, such as the mechanism but not
the rule, reopen it for that part and say in the block what still stands. Do the same for every
section that rests on the old choice: what no longer holds and has no new answer becomes a marker.

Then bring every other section in line with the decisions as they now stand, diagrams included. A
new answer replaces the text it makes false. Check the template's section table again, since a
changed decision can bring a conditional section in or take it out. Rebuild "Decisions needed"
from the blocks and the markers. A hole the changes open up is handled as step 1 of the first pass
handles an unknown.

Done when "Decisions needed" matches the blocks and markers exactly, and a superseded choice is
mentioned only in a block's options that lost and its review note.

## 3. Set the doc's status

- A decision is still Proposed or Open, or a marker remains → **In review**.
- Nothing remains → run the **cold read** in [cold-read.md](cold-read.md), once. When it is
  closed and still nothing remains, check the doc is **ready**:
  - every goal, constraint and quality scenario has something in Testing approach that proves it,
    or a line under "Risks and unknowns" that accepts it
  - every external dependency has a decided failure behaviour, wherever the doc states it
  - every hard-to-reverse decision names an option that lost, or the author confirms none was
    considered
  - no two statements contradict each other: re-read the whole doc for this, not only what this
    pass changed

  Then ask the author to confirm acceptance. On yes, the header becomes `**Status:** Accepted`
  with `**Accepted:** <YYYY-MM-DD>`, and the body of "Decisions needed" becomes "None. Accepted
  on <date>."
- The author says the design is dropped → **Abandoned**, with one line under the header saying
  why. The rest of the doc stays as the record.

## 4. Hand off

The file stays uncommitted: committing and sharing it are the author's. Tell them what changed,
decision by decision, any new claim about the current system you could not check, and each rule,
reason or behaviour you inferred and no source states. Then:

- **In review**: what remains, each item with what it needs and from whom. For Open decisions
  that are the author's own to settle, name `/grilling <path>` (`/mattpocock-skills:grilling`),
  followed by `/to-design-doc <path>` again.
- **Accepted, New system or Change**: the next command, run in a new session:
  `/create-spec <path>`. List the hard-to-reverse decisions as ADR candidates for
  `/domain-modeling` (`/mattpocock-skills:domain-modeling`), which owns the ADR format and the
  test for when one is warranted.
- **Accepted, Direct**: the prompt for a new session: "Implement `<path>`. The design doc is the
  authority on scope, constraints and behaviour; where it and the code disagree, or it leaves out
  something that changes behaviour, stop and ask. You are done when its acceptance criteria hold
  and its commands pass."
- **Accepted, any profile**: once it is built and before it merges, `/to-design-doc <path>` again
  runs the ship pass, which updates `ARCHITECTURE.md`.
