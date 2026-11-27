---
name: refine-ticket
description: Refines one existing ticket in place until an unattended agent can build it. It checks the ticket's claims against the code, settles its open decisions with the human, rewrites the body in the /cut-tickets format and labels it, or sends the ticket to be closed, turned into a spec or grilled when it cannot be refined.
argument-hint: "<#issue | ticket.md>"
disable-model-invocation: true
---

# Refine Ticket

A ticket is the **whole brief** for an agent nobody is watching. That agent reads the ticket,
builds it and cannot ask, and it treats every sentence as settled fact. A ticket written in a
hurry, or by a review bot, states guesses in the same voice as facts. This skill takes one such
ticket and ends in exactly one **outcome**:

| Outcome | When | What happens to the ticket |
| --- | --- | --- |
| **Refine** | every claim is checked and every gap answered | new body, one category label, a ready label |
| **Hold** | the human defers a gap | new body with `## Open questions`, one category label, no ready label |
| **Too big** | it is more than one slice | left as it is; the hand-off names `/create-spec` |
| **Not defined** | what to build, or why it fails, is unknown | left as it is; the hand-off names the skill that finds out |
| **Close** | already done, a duplicate, or obsolete | one comment with the evidence, then closed |

Four words carry the skill:

- **Source**: every line of the new body traces to the ticket (its body and comments), the code
  at the base commit, or what the human says in this session.
- **Claim**: what the ticket states as fact about the system. The symptom is usually real. The
  explanation is often a plausible story told from reading the code.
- **Gap**: what the ticket needs and no source decides. A gap goes to the human as a question.
- **Pointer**: a symbol and the file it lives in, checked against the code. A pointer carries no
  line number, because lines move with every commit and symbols rarely do.

## 1. Read the ticket

Read `docs/agents/issue-tracker.md`, `docs/agents/domain.md` and, if it exists,
`docs/agents/triage-labels.md`. If the first two are missing, stop and tell the human to run
`/setup-matt-pocock-skills` (`/mattpocock-skills:setup-matt-pocock-skills`).

Take the ticket from the argument:

- **An issue (`#N` or a URL)** → read its body and its comments, as the tracker doc says.
  Decisions often live only in the comments. Read its labels, state, parent, sub-issues and
  linked pull requests.
- **A path** → read the file in full, with its `Status:` line and its `## Comments`.
- **No argument** → ask which ticket.

Stop when the argument is not a ticket: for a pull request, say this skill refines issues. An
issue with sub-issues or the `spec` label is a spec, and `/cut-tickets` is the skill that works
on it.

Then read what the ticket hangs off:

- **An Agent brief**: a comment headed `Agent Brief`, left by `/triage`. It is a source, and
  where it disagrees with the body the brief is the newer word. Note who wrote it: step 7 needs
  to edit it.
- **A parent spec**: read the spec, and list the `AC-n` ids each sibling ticket carries.
- **Other issues**: search the tracker's open and recently closed issues with the ticket's key
  nouns. Note each duplicate and each one that overlaps.
- **The glossary and the ADRs** for the area, following `domain.md`.

Done when you can list the ticket's claims, the decisions it leaves open, its edges (parent,
siblings, blockers, linked pull request) and the issues that overlap it.

## 2. Explore the code

Agents branch from the tip of the default branch, so that is the code to read. Run `git fetch`
and read with `git show origin/<default>:<path>` and `git grep <pattern> origin/<default>`,
leaving the checkout as it is. Without a remote, read `HEAD`. Record the short SHA you read as
the **base commit**.

When the ticket is about code on an unmerged pull request, read that pull request's head, and
record it as the base commit together with the pull request's number.

Find, for what the ticket asks:

- the **seam**: the highest existing place where its behaviour can be observed in a test, and
  the entry point that reaches it (an endpoint, a command, a screen)
- the **symbols** that change or get extended, with their files
- the **prior art**: the nearest existing behaviour and the tests that cover it, or the note
  "first of its kind here"
- the **gate**: the commands that build, lint and test the repo, from its build files and CI
  config
- anything that only a **human** can supply: a secret, an account, a setting in an external
  console, a judgement by eye

Then run two checks:

- **Already done.** Search for the behaviour by its domain concept, in the glossary's terms and
  not only in the ticket's wording, and for a test that covers it.
- **Size.** Sketch the criteria the ticket would carry. It is more than one slice when it needs
  more than about 8 criteria, spans two seams, or holds two behaviours that can be demoed apart.

Done when both checks have a result, each with where you looked, and you hold the seam, at
least one symbol with its file, the prior art and the gate, or can say which of them the ticket
is too vague to have.

## 3. Leave early when the ticket cannot be refined

Three outcomes leave the body as it is. When step 2 shows one, tell the human which, with the
evidence, and wait for their answer. They can overrule you: then go on to step 4.

**Close.** Recommend it only for a fact you can show:

- **already done**: the behaviour exists, shown by its symbol and by a test or the pull request
  that added it
- **duplicate**: another ticket asks for the same thing, named by its identifier
- **obsolete**: the code the ticket is about is gone, shown by the commit that removed it

A ticket that is only partly done is refined down to what remains. Turning down a valid request
is the human's call and no outcome of this skill.

**Too big.** The size check failed. Name `/create-spec <the same argument>`, then
`/cut-tickets` on the spec it publishes, and tell the human to close this ticket as superseded
once the spec exists. Two cases stay in this skill:

- **A bundle** of unrelated items, such as three separate bugs from one review. A spec is the
  wrong tool for it. List the items and ask which one this ticket keeps. Refine that one, and
  name the others in the hand-off for the human to file.
- **A ticket of a spec.** Its spec exists, so trim the ticket to the criteria that fit one
  slice and move the other `AC-n` ids to Out of scope. `/cut-tickets` on the spec then cuts
  the criteria no ticket carries. The trim is confirmed in step 5.

**Not defined.** The ticket has more gaps than one message can settle: more than about three,
or gaps where one answer changes which questions come next. Name the skill by the kind of
unknown:

- behaviour or scope nobody decided → `/grill-with-docs` (`/mattpocock-skills:grill-with-docs`)
  when the repo has a glossary (`GLOSSARY.md`, `GLOSSARY-MAP.md` or `CONTEXT.md`), and
  `/grilling` (`/mattpocock-skills:grilling`) when it has none
- a bug whose cause you could not find or reproduce → `/diagnose`
- a technical unknown, such as "can X do Y here" → `/spike`

List the open questions you found, so the next skill starts from them.

On the human's yes:

- **Close** → post one comment with the evidence, then close the ticket as the tracker doc
  says: as completed when it is already done, as not planned for a duplicate or an obsolete
  ticket.
- **Too big** and **Not defined** → remove a ready label the ticket carries, and change
  nothing else. An agent polling the tracker would otherwise start on it.

On a local-markdown tracker, [references/local-markdown.md](references/local-markdown.md) says
how each of these is written. Then go to step 8.

Done when the human has confirmed the outcome and the ticket shows it, or they have overruled
it and you are on step 4.

## 4. Verify the claims

List the ticket's claims and try to **break** each one. A search for matching code confirms
too easily: it finds the code and stops. Use the cheapest check that could prove the claim
wrong:

- **Read the cited code** at the base commit. It often says something narrower than the ticket.
- **Run the existing test.** A claimed bug that a passing test covers is not the bug the ticket
  describes.
- **Reproduce it** with a throwaway script, for behaviour that depends on a runtime or a
  database engine.
- **Query the data**, read-only, for a claim about what is stored.

Run reproductions and the gate in a throwaway environment outside the repo, on a clean copy of
the base commit. Afterwards stop what you started (containers, servers) and delete the
environment.

Each claim ends in one of three states:

- **Verified**: it goes into the body in its strongest form.
- **Corrected**: the body states what you found. The original goes in the `Refined` comment of
  step 7.
- **Unverifiable** from here, such as production data or a third-party service: when the ticket
  depends on it, it becomes an `Assumes` line, and otherwise it is left out.

The correction worth the most is a **missing condition**: the symptom is real and fires under
conditions the ticket never mentions. It changes what to reproduce and what the criteria
assert. A cause that would fire far more often, or far less often, than the report says usually
has one. [references/worked-example.md](references/worked-example.md) shows such a correction
from report to ticket: read it before your first verification.

Run the gate once at the base commit. A **red** gate stops the building agent at its first
command, so it is a gap for step 5. A gate that cannot run after you installed the project's
development dependencies is **unverified**: the ticket gets the line
`Assumes: the gate passes at the base commit`.

Verification can change the outcome. A bug that no longer reproduces and that the code shows
fixed is a Close. A symptom that is real with a cause you could not find is Not defined, for
`/diagnose`. Go back to step 3 for either.

Done when every claim is verified, corrected or unverifiable, each with how it was checked, and
the gate is green, red or unverified.

## 5. Confirm with the human

Show the human, in one message:

1. the **outcome** you expect and the **category label**, each with its reason
2. each **claim** with its state: how it was verified, what replaced it, or why it cannot be
   checked
3. the **criteria** as one-line titles with their ids, the seam, and the gate with its state
4. every **gap** as a numbered question with your recommended answer, then the answers you
   closed from prior art, each with its source, for them to overrule
5. the **scope**: the part that is already done, the part another issue covers, the `AC-n` ids
   trimmed from a ticket of a spec, and the items a bundle gives up
6. what needs a **human**
7. your own **doubts**: what you would change and no source asks for. They stay out of the
   ticket unless the human takes one.

**Category.** Exactly one, and it replaces any other of the three on the ticket:

- `bug`: the system does something other than what was intended
- `enhancement`: behaviour that a user can see is added or changed
- `tech-debt`: nothing a user can see changes (a refactor, tests, a dependency, a cleanup)

**Gaps.** Something is a gap when two answers give different observable behaviour, when it
fixes a durable contract (a response body, an error code, a column or config name), or when
another ticket relies on it. Also a gap:

- a term the glossary lacks or defines differently
- a criterion that no existing seam can observe
- a red gate, where the question is whether the ticket waits for the repair

When the code's prior art or a standard the repo already follows points to one answer, take it
and cite it as the source: it is **closed from prior art**, shown and not asked. Prior art
closes only an answer that adds behaviour. An answer that changes what an existing caller gets
today, such as another status code for a request that already had one, is asked, however
standard it is. Everything else, such as internal names and structure, is the builder's choice.

An answered gap becomes a source, cited as **decided while refining**. A deferred gap, which
includes "decide later", makes the outcome **Hold**.

**Human work.** A ticket that is human work as a whole (a judgement by eye, a setting in an
external console) gets the `ready-for-human` label and a `## Needs a human` section. A ticket
that only needs something from a human first (a secret, an account) stays an agent ticket: it
carries an `Assumes` line for that fact, and the hand-off tells the human what to do first.

Done when the human has approved the outcome, the category and the scope, and every gap is
answered or deferred.

## 6. Write the draft

Write the body with [references/template.md](references/template.md), in
`~/.cache/refine-ticket/<repo>-<ticket>.md`. `<repo>` is the repo root's folder name and
`<ticket>` is the issue number or the file's slug. Start from an empty file: a draft already
there is from an earlier run. The draft stays outside the repo and outside the tracker until
the human says yes.

Write for a reader who has this ticket and the repo, and nothing else. Aim for about a page,
because shorter tickets get built more reliably, and keep any line that removes a guess.

Keep what was already right, starting with the title when it still names the behaviour.

A ticket that is already in the format, cut by `/cut-tickets` or refined before, was approved
by a human as it stands, so its lines are **settled**. A settled line changes, and a line is
added, for three reasons only:

- the gap this run answers, with the criterion that makes the answer observable
- a claim or a pointer that verification broke at the base commit
- what the human asks for in this session

Anything else you would improve, such as a decision you would add, a criterion you would
sharpen or a constraint the cold read suggests, is a **doubt**. Doubts stay out of the draft.
List them in step 5 or in the after-approval message, and write one in when the human asks for
it. A ticket that grows on every pass hides the real change from the human who compares the
two, and is no longer the ticket they approved.

In a ticket of a spec, `## Parent` and every spec-owned `AC-n` line stay word for word. When
verification shows that one of those criteria is wrong, stop and name `/create-spec` on the
spec: the criterion is the spec's to change.

Check every pointer at the base commit: the symbol is defined in the file the pointer names
(`git grep -n <symbol> <base> -- <path>`).

Then run the **cold read** in [references/cold-read.md](references/cold-read.md): a fresh
reader with only the draft and the repo lists what it would have to guess. It finds what you
cannot see after reading the code.

Whatever changed since the human confirmed goes to them in one **after-approval message**,
before step 7 asks for the yes: each new gap with your recommended answer, and each criterion
or decision you added. Only an answer given after that message counts: a yes from earlier in
the session was given before the human saw it. A gap in it that stays unanswered is deferred.
It goes under `## Open questions`, its answer stays out of the criteria and decisions, and the
outcome is Hold.

Done when all of these hold:

- every criterion is one physical line starting `- [ ]`, because the engines that run tickets
  read criteria line by line
- every criterion, decision and constraint names its source
- every criterion can fail: some input at its seam separates a right build from a wrong one
- every pointer resolves at the base commit and carries no line number
- the ticket fits the size rule of step 2
- in a ticket that was already in the format, every changed or added line has one of the three
  reasons above
- the cold read is closed, as its reference defines
- if anything changed since the human confirmed, they have answered the after-approval
  message, or its unanswered gaps are deferred and the outcome is Hold

## 7. Publish

Publishing replaces what the ticket said, for other people and for any agent polling the
tracker. Give the human the draft's path and ask for a yes. Their edits to the file are part of
the ticket.

On a yes, on the **same ticket**:

- **Body**: replace it with the draft, as the tracker doc says, and the title when it changed.
  For a local-markdown tracker, follow
  [references/local-markdown.md](references/local-markdown.md).
- **Category label**: set the one confirmed in step 5 and remove the other two.
- **Ready label**: `ready-for-agent` for Refine, or `ready-for-human` for human work, using the
  strings in `triage-labels.md`. A Hold gets neither, and loses one it carried.
- **A missing label**: create it. `tech-debt` and the ready labels are not on a new tracker.
- **An Agent brief**: some engines read the brief in place of the body, so an old one would be
  built instead of what you wrote. Edit the comment down to one line: "Superseded: the issue
  body now holds this ticket." When the tracker does not let you edit it, tell the human and
  leave the ready label off until they have.
- **The `Refined` comment**: post one comment headed `Refined` when a claim was corrected or
  left out, or a gap was answered. For each, give what the ticket said, what replaced it and
  how it was checked, or the question, the answer and whether the human gave it or accepted
  your recommendation. Post none when there is nothing to list.
- **The spec**: when an answer closes one of the parent spec's open questions, post the same
  answer as a comment on the spec, headed `Decided while refining`. The spec's body, state and
  labels stay as they are.

Then read the ticket back from the tracker and compare: the body equals the draft, and the
labels are the ones above. Fix what differs and read it back again.

Without a way to write to the tracker, give the human the draft's path and the labels to set,
and say that nothing was published.

Done when the read-back matches.

## 8. Hand off

Tell the human:

- the outcome, with the ticket's link or path, its title and its labels
- what was corrected and what was decided, in a line each
- for a **Hold**: each open question, and `/refine-ticket <the same argument>` to release the
  ticket once it is answered
- for **Too big**: the commands of step 3, and the bundle items to file
- for **Not defined**: the skill to run with the open questions, then
  `/refine-ticket <the same argument>` in the same conversation, so its decisions are sources
- what the human must do first: a prerequisite named on an `Assumes` line, an Agent brief to
  edit, a red gate to repair
- the terms the glossary lacks and the decisions that are hard to reverse, as candidates for
  `/domain-modeling` (`/mattpocock-skills:domain-modeling`). This skill writes neither.
- what the gate cannot prove: the ticket's `By reading` lines
- the next command for a ready ticket: `/do-ticket <N>` or `/implement-ticket <N>` for a
  ticket with no spec, and `/do-spec <N>` on the spec for a ticket of a spec
