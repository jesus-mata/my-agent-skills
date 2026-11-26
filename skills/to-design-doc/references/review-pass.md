# Review pass

Folds what reviewers said into an existing design doc. The human running the skill is the doc's
**author**. Reviewers give input; a decision changes status when the feedback and the author's
word together settle it.

## 1. Collect the feedback

Read the doc in full, then every source of feedback the author gave:

- text or files in the conversation
- a PR or MR reference: read it with `gh` or `glab`, both the conversation and the inline review
  comments, which come from separate endpoints
- a grilling held in this conversation on the doc's Open decisions

With no feedback in hand, ask the author for it in one question. If the doc is already Accepted
or Abandoned, say so and ask what they want changed before editing anything.

Done when every piece of feedback maps to a decision id, a section of the doc, or a new question.

## 2. Apply it

Each piece of feedback leads to one outcome. Block format and the review note are in
[decision-block.md](decision-block.md), and the writing rules at the top of
[template.md](template.md) apply to everything you rewrite.

| The feedback | What changes |
| --- | --- |
| Reviewers sign off on a Proposed decision | Status becomes Decided. The Needed line goes. |
| A different option wins and the author agrees | Rewrite the block: the title states the new decision, the old choice joins the options that lost with the reason it lost, and the accepted costs are rewritten. Add the review note. |
| An Open decision is settled | Rewrite it as a decided block, status Decided. Add the review note. |
| A question or a concern with no position, or reviewers who disagree with no ruling from the author | Status stays. The Needed line records what was asked, by whom, and what would settle it. |
| A question from a reviewer or the author that no decision covers | A new Open decision at the next free id, with the options the feedback gives and no others. |
| An answer to a `Not yet discussed` marker | The marker is replaced by the content. |

A changed decision **ripples**. Re-read every decision that lists it under "Depends on". Where
the old choice no longer holds and the feedback does not settle the new one, that decision
becomes Open.

Then bring the rest of the doc in line with the decisions as they now stand: Summary, the design
narrative, the diagrams, Who it serves, Testing approach, Risks and unknowns. Rebuild "Decisions
needed" from the blocks and the markers.

Done when "Decisions needed" matches the blocks and markers exactly, and a superseded choice is
mentioned only in a block's options that lost and its review note.

## 3. Set the doc's status

- A decision is still Proposed or Open, or a marker remains → **In review**.
- Nothing remains → ask the author to confirm acceptance. On yes, the header becomes
  `**Status:** Accepted` with `**Accepted:** <YYYY-MM-DD>`, and the body of "Decisions needed"
  becomes "None. Accepted on <date>."
- The author says the design is dropped → **Abandoned**, with one line under the header saying
  why. The rest of the doc stays as the record.

## 4. Hand off

The file stays uncommitted: committing and sharing it are the author's. Tell them what changed,
decision by decision, then:

- **In review**: what remains, each item with what it needs and from whom. For Open decisions
  that are the author's own to settle, name `/grilling <path>` (`/mattpocock-skills:grilling`),
  followed by `/to-design-doc <path>` again.
- **Accepted**: the next command, run in a new session: `/to-spec <path>`
  (`/mattpocock-skills:to-spec`). List the hard-to-reverse decisions as ADR candidates for
  `/domain-modeling` (`/mattpocock-skills:domain-modeling`), which owns the ADR format and the
  test for when one is warranted.
