# to-design-doc

Turns a `/grilling` into a design doc, iterates on it with you until the design is final, and
records what shipped in `ARCHITECTURE.md`. The accepted doc is the context for the agent that
builds it.

Use it before building:

- a new app or system
- a feature that adds to or changes an existing architecture
- a small change with a decision worth writing down

A change you can describe in one sentence needs no doc.

## How to use it

It is one command, run at different moments. It picks what to do from the file you pass and the
state of that file.

```
/grilling                                     settle the decisions
/to-design-doc                                write the doc
/to-design-doc docs/design/<doc>.md           iterate, as many times as you need, then accept
/create-spec docs/design/<doc>.md             large work: spec, then /cut-tickets
/to-design-doc docs/design/<doc>.md           once built, before merging
```

Only you can start it: the model never invokes it on its own.

### 1. Settle the decisions

Run `/grilling` (`/mattpocock-skills:grilling`) on your idea. The skill records decisions and makes
none, so with no decisions to work from it stops and sends you back here.

### 2. Write the doc

Run `/to-design-doc` in the same conversation. If the grilling happened elsewhere, pass its
transcript. A spike report or an earlier doc can go along as extra context:

```
/to-design-doc notes/grilling-exports.md docs/spikes/stream-exports/report.md
```

It shows you the profile, the decisions, the constraints and the gaps in one message. Correct the
lists and answer the gaps you can, then it writes `docs/design/<date>-<slug>.md` as **In review**.
To skip that message, say "go ahead without checking".

### 3. Iterate until nothing is open

Start with the doc's **Decisions needed** section, which lists everything still waiting for an
answer. Give feedback in any of these ways, then run `/to-design-doc <doc>`:

- edit the doc by hand; an edited decision counts as your word
- leave notes inside the doc; they are removed once applied
- write your answers in the chat: `/to-design-doc <doc> D2: sign off. D5: use SQS, not pg-boss`
- pass a PR or MR whose comments hold the feedback

A changed decision ripples. Whatever relied on the old choice is updated, or reopened when your
feedback doesn't settle it.

### 4. Accept it

Run the same command with nothing left open. A **cold read** comes first: a fresh agent with only
the doc and the repo looks for whatever it would have to guess. You rule on each finding, then
confirm, and the doc becomes **Accepted**.

### 5. Build it

- **New system or Change:** run `/create-spec <doc>` in a new session, then `/cut-tickets`.
- **Direct:** paste the prompt the skill gives you into a new session. The doc already holds the
  acceptance criteria and the commands to run.

### 6. Close it

With the build finished and still on its branch, run `/to-design-doc <doc>` and say it is built. It
compares the doc with the code and asks you about each difference. When none is left as a defect,
the doc is frozen as **Implemented** and `ARCHITECTURE.md` is updated, so both can go in the same PR.
If the repo has no `ARCHITECTURE.md`, it offers to create one.

A later change gets a new design doc.

## Profiles

The skill picks one and you can correct it. The profile decides which sections the doc has.

| Profile | When | Up to | Goes to |
| --- | --- | --- | --- |
| **New system** | There is no existing architecture to respect | 4,000 words | `/create-spec` |
| **Change** | It adds to or alters an existing system | 2,500 words | `/create-spec` |
| **Direct** | One session can build it, and nothing in it is hard to reverse | 800 words | the implementing agent |

Some sections appear only when they apply, such as Security or Compatibility and rollout. The ones
left out are named on the doc's "Not applicable" line. The full table is in
[references/template.md](references/template.md).

## Reading the doc

| You see | It means |
| --- | --- |
| **Decided** | Settled |
| **Proposed** | Chosen, but hard to reverse, so it waits for your sign-off, or a reviewer's |
| **Open** | Nobody has decided it yet |
| `Not yet discussed` | A section has no answer. The skill leaves the gap visible instead of inventing one |

The doc can't be Accepted while a Proposed, an Open or a `Not yet discussed` remains. A question
under "Risks and unknowns" doesn't block it.

Ids are stable, so use them in feedback: `D3` is a decision, `C2` a constraint, `QS1` a quality
scenario, `S1` a smaller decision.

## Good to know

- It never commits. Committing and sharing the files are up to you.
- Each hand-off lists what the skill inferred and what it could not check against the code. Read
  that list before accepting.
- Outside reviewers are optional. Name them, and a decide-by date, when you want them in the header.
- To drop a design, say so in a review pass. The doc stays as **Abandoned**, with the reason.
- The reasoning behind the template, with its sources, is in
  [architecture-doc-practices.md](../../docs/research/architecture-doc-practices.md).
