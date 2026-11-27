# Ticket practices

Research notes for the `cut-tickets` skill. It cuts a spec made by `create-spec` into tickets,
published as sub-issues of the spec. Each ticket is then built by an unattended agent in its own
worktree, reviewed against the ticket, and E2E-tested with the rest of the spec.

Researched 2026-11-26 by a research subagent reading the sources linked below. The claims are
its findings; I have not re-read each source myself.

- **[second-hand]** marks claims known only from a search summary, not from a fetched source.
- **Rec:** marks a choice made for the skill, as opposed to evidence.

---

## Why a new skill

`cut-tickets` replaces `/mattpocock-skills:to-tickets` (v1.3.1) after `create-spec`. Problems
found in the upstream skill, by severity:

| Severity | Problem | Fix in `cut-tickets` |
| --- | --- | --- |
| Critical | The ticket is What to build, criteria and Blocked by. It carries no decisions, constraints, out of scope or seam, so an agent that reads only the ticket guesses. | The ticket inlines the decisions and constraints its code depends on, each citing its spec id, plus Out of scope and Verification. |
| Critical | No traceability: `create-spec` gives every criterion an `AC-n` id and nothing checks where each one lands. | One owner per criterion, copied verbatim with its id, and a coverage table shown before writing. |
| High | Criteria have no required form. `kagwa` reads one physical line per `- [ ]` item, so a wrapped criterion arrives truncated. | One physical line per criterion. |
| High | Nothing says how a ticket is proven. | A Verification section: seam, entry point, prior art and the spec's gate commands. |
| High | `## Parent` is written only when the source was an issue. | Always written, with the date and the base commit. |
| High | Exploring the code is optional, and "avoid file paths" leaves the agent no anchors. | Exploring is a step. Pointers are a symbol plus its file, checked at the base commit, never a line number. |
| High | Every ticket is `ready-for-agent` "by construction". | Human slices are split out as `ready-for-human`; a ticket with a deferred gap is held with no ready label. |
| High | Undecided behaviour is filled in by the model. | A gap goes to the human; the answer is recorded in the ticket and in a comment on the spec. |
| Medium | Blocking edges mean "must finish first" only, so parallel tickets collide on shared surfaces. | Needs edges and ordering edges; a shared surface is laid in an earlier slice when possible. |
| Medium | Publishing is not verified and creates duplicates when re-run. | A read-back after publishing; a re-run cuts only uncovered criteria. |
| Medium | "Fits in one context window" is the only sizing rule. | Story-sized: 2 to 5 spec criteria at one seam, landing in a few places, and about 8 criteria at most with ticket criteria counted. |
| Low | The approval step asks whether the granularity feels right. | It shows the coverage table, the gaps and the cutter's own doubts. |

## Per-source findings

**Anthropic**
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices): "Give Claude
  something it can run that comes back pass or fail." Ask for evidence, "the command it ran and
  its output". Write down only "what Claude can't find by reading the repo". For an unattended
  run: does it know what done looks like, can it check its own work, what may it touch, what
  stops it.
- [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents):
  agents try "to do too much at once" and "mark a feature as complete without proper testing".
  One feature at a time; never remove or edit tests.
- [Multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system):
  a brief needs "an objective, an output format, guidance on the tools and sources to use, and
  clear task boundaries".
- [Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents):
  "the smallest possible set of high-signal tokens".

**GitHub**
- [Copilot task best practices](https://docs.github.com/en/copilot/tutorials/coding-agent/get-the-best-results):
  a clear problem, "complete acceptance criteria", and "directions about which files need to be
  changed". The agent sees the issue as it stood at hand-off and nothing later.
- [Spec Kit](https://github.com/github/spec-kit) tasks and `/analyze`: every task carries a file
  path and a story label; `[P]` marks tasks on different files. "Use citations instead of
  duplicated constraint prose." The analyzer flags requirements with no task, tasks with no
  requirement, vague adjectives and terminology drift.

**OpenAI**
- [Codex best practices](https://developers.openai.com/codex/learn/best-practices): Goal,
  Context, Constraints, Done when.
- [ExecPlans](https://developers.openai.com/cookbook/articles/codex_exec_plans): the reader has
  "only the current working tree and the single ExecPlan file". Acceptance is "behavior a human
  can verify", not "added a HealthCheck struct". State exact commands and expected results.
  "Prefer stable names and paths such as `crate::module::function`." "Do not outsource key
  decisions to the reader."
- [Harness engineering](https://openai.com/index/harness-engineering/): a large instruction
  document "rots instantly"; "anything it can't access in-context while running effectively
  doesn't exist".
- [SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 38.3% of issues
  were underspecified and 61.1% had tests that reject valid solutions. Resolved means the named
  tests fail before and pass after, and the existing ones still pass.

**Cognition (Devin)** ([instructing](https://docs.devin.ai/essential-guidelines/instructing-devin-effectively), [good vs. bad](https://docs.devin.ai/essential-guidelines/good-vs-bad-instructions), [when to use](https://docs.devin.ai/essential-guidelines/when-to-use-devin))
- Make the judgment calls for the agent; name a reference file to imitate; define how the result
  is evaluated. A task of "three hours or less" for a human is the working size.

**AWS Kiro** ([specs](https://kiro.dev/docs/specs/)): EARS requirements; a bugfix spec states
unchanged behaviour as "SHALL CONTINUE TO"; tasks form a dependency graph run in waves.

**HumanLayer** ([ACE-FCA](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md), [plan template](https://github.com/humanlayer/humanlayer/blob/main/apps/riptide-rpi-claude-plugin/skills/create-plan/references/plan_template.md))
- Incorrect information is worse than missing information, which is worse than noise.
- The plan pins `sha`, `repo` and `branch`, lists "What We're NOT Doing", and splits automated
  from manual verification.

**Matt Pocock** ([to-tickets](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-tickets/SKILL.md), [agent brief](https://github.com/mattpocock/skills/blob/main/skills/engineering/triage/AGENT-BRIEF.md))
- Vertical slices, blocking edges, the frontier, expand–contract for wide refactors.
- "Durability over precision": a ticket may wait "days or weeks", so name types and signatures
  and leave out file paths and line numbers. State what is out of scope.

**Geoffrey Huntley** ([Ralph](https://ghuntley.com/ralph/)): one item per loop. The agent "runs
ripgrep and comes to the incorrect conclusion that the code has not been implemented", so tell it
to search before assuming.

**Birgitta Böckeler** ([SDD tools](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)):
16 acceptance criteria for a small bug is "a sledgehammer to crack a nut"; an agent took notes
about existing classes as a new specification and built them again.

**Papers**
- [Ambig-SWE](https://arxiv.org/abs/2502.13069): agents "struggle to distinguish between
  well-specified and underspecified instructions" and do not ask by default.
- [What makes an issue ready for Copilot](https://arxiv.org/abs/2512.21426): merged PRs come from
  issues that are shorter, well scoped and hint at the relevant artifacts. A longer body lowers
  the merge likelihood by 9%. Correlational.
- [What makes a good bug report for an agent](https://arxiv.org/abs/2607.07593): localization
  cues and expected behaviour raise the solve rate; longer reports lower it.
- [What makes issue resolution difficult](https://arxiv.org/abs/2608.18280): difficulty is driven
  by patch fragmentation and repository size.
- [ImpossibleBench](https://arxiv.org/abs/2510.20270): agents delete or edit failing tests;
  an explicit abort option cut GPT-5's cheating rate from 54% to 9%, with a much smaller effect
  on Claude Opus 4.1.

**Classic**: [INVEST](https://xp123.com/invest-in-good-stories-and-smart-tasks/) (independent,
small, testable, sliced vertically), [parallel change](https://martinfowler.com/bliki/ParallelChange.html),
[Given/When/Then](https://martinfowler.com/bliki/GivenWhenThen.html).

## Where the sources disagree

- **File paths.** Copilot, Spec Kit, ExecPlans, HumanLayer and Devin include them, and two papers
  find that localization cues raise success. Pocock bans them because tickets wait while the
  tree changes.
  **Rec:** a pointer is a symbol plus its file, checked at a base commit the ticket records, and
  never a line number. The symbol survives a move; the ticket tells the agent to search by it.
- **Inline or cite.** ExecPlans inline everything. Spec Kit, Pocock and HumanLayer cite a
  canonical parent and ban duplicated constraint prose.
  **Rec:** inline what the ticket's code depends on, one line per decision with its spec id, and
  copy the owned criteria verbatim so there is one wording. `develop-ticket` also reads the spec
  as background, and the ticket wins on scope.
- **Prescribe or state behaviour.** Devin and HumanLayer give implementation steps; Pocock,
  Codex and Anthropic state behaviour only. All agree the author makes the decisions.
  **Rec:** behaviour and decisions, no step lists.
- **Blocked: stop or decide.** Most sources say stop; ExecPlans say resolve it and log it.
  Ambig-SWE shows neither rescues an underspecified ticket.
  **Rec:** remove ambiguity while cutting (gaps, a cold read). In the ticket, an `Assumes` line
  names a concrete reason to stop.
- **How much context.** Devin says more is better; Anthropic, OpenAI, Huntley and three papers
  say less.
  **Rec:** about a page per ticket.
- **Parallelism.** Pocock, Kiro and Spec Kit run the frontier in parallel; Huntley and
  Anthropic's multi-agent post are sceptical for coding.
  **Rec:** parallel by default, with an ordering edge where two tickets share a surface.

## Not adopted

- **A size limit in diff lines or files.** No source gives one. The cap of about 8 criteria per
  ticket is not sourced either: it comes from a dry run that produced a two-page ticket with 12.
- **Always / Ask first / Never tiers.** They were written for supervised agents, and "ask first"
  has no meaning with nobody there.
- **Exact commands with an expected transcript per criterion** (ExecPlans). The tests do not
  exist when the ticket is written, so the names would be invented. The ticket names the seam,
  the prior art and the gate; `develop-ticket` reports the test that proves each criterion.
- **A per-ticket list of files it will touch** (Spec Kit's `[P]` rule). It is a prediction that
  goes stale as siblings merge. Shared surfaces are handled once, while cutting.
- **Spec Kit's ban on restating constraints.** It assumes every agent reads the design
  documents. Here a ticket can be picked up by a consumer that reads only the ticket.

## What the dry runs changed

Two runs on the rate-limits fixture, each by a fresh agent with the local-markdown tracker.

- **Run 1** (first draft) cut 5 tickets in a chain. Its cold reads found 14 and then 7 holes.
  It led to: a source tag on every ticket criterion, the gap test, the mismatch step, a full
  cold-read brief with a two-round limit, and drafts kept outside the tracker.
- **Run 2** (revised) cut 2 tickets, one with 12 criteria. Its cold reads found 5 holes and then
  none. It led to: the cap of about 8 criteria, the promise check between tickets, gaps closed
  from prior art, and an outcome for a gate that cannot be run.

- **Run 3** (second revision) cut 3 tickets: the same two feature tickets as run 2, at 7 and 4
  criteria, and a repair ticket for a lint error in the fixture. Its cold reads found 6 holes and
  then 2. Every scripted check passed. It led to: running the gate in a throwaway environment
  before calling it unverified, an after-approval message for whatever changes the cut late, and
  a cold read for a ticket written after the first round.

The same spec cut into 5 tickets, then 2, then 2 plus a repair, so the feature cut settled once
the size and merge rules were written down. Two things did not settle. The gap test still asks
about as many questions (8, 12 and 12, counting the one answered up front). And the cap can be dodged by writing a contract as a
Decisions line where a ticket criterion would be proven by the E2E run. The rules after run 3
have not been run.

## Gaps in the evidence

- No source measures whether an implementing agent opens a linked parent spec.
- No source measures how fast file paths in tickets go stale.
- No source describes a shared-surface declaration, or adapts "ask first" to unattended runs.
- Not fetched: Definition of Ready (403), *The Pragmatic Programmer*, Sweep's docs.
