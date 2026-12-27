# Architecture doc practices

Research notes for revising the `to-design-doc` skill and its template. The document they describe
presents the architecture of a new system, or of a change to an existing one. Its author reviews it
with Claude until it is final, usually with no other reviewer. It then goes to `/create-spec` (large
work) or straight to an implementing agent (small work).

Researched 2026-12-26. This extends [design-doc-practices.md](design-doc-practices.md) and does not
repeat it; section 1 corrects it.

- Every linked page was opened for this research, and quotes were compared with the page text. For
  a few papers only the abstract was read; those are marked **[abstract only]**.
- **[secondary]** marks a claim known through someone other than its owner. **[unverified]** marks
  one that could not be confirmed.
- **[measured]** marks an experiment or dataset; **[advice]** marks a vendor's or practitioner's
  recommendation. Most measured results are recent, small, or single-author preprints.
- **Rec:** marks my judgement, as opposed to evidence.

---

## Summary

1. **Explicit obligations are the best-supported content.** Constraints, invariants, things that
   must not happen, edge cases and failure behaviour cut hidden-test failures by 47%; a tidier
   structure alone cut them by 9% (section 5). The current template has no home for any of them.
2. **Every constraint also costs something.** Agents lost about 27 points of test pass rate as
   structural requirements piled up. List only real constraints, and few of them (section 5).
3. **Do not describe what the agent can read in the code.** Repository overviews did not raise task
   success in the largest study. A new system is the exception: there is no code to read yet.
4. **One fixed shape for every doc is the wrong default.** arc42, Google, Kubernetes and Fairbanks
   all scale content by need or risk. Use three profiles, with sections added by trigger (section 7).
5. **A new system needs seven things a feature doc can skip**: constraints, 3 to 5 measurable
   quality scenarios, building blocks with data ownership, contracts, failure behaviour, trust
   boundaries, and the stack with its reasons (section 2).
6. **A change needs the delta and its safety case**: what changes, what must not, who is affected,
   compatibility, data migration, and how to roll back (section 3).
7. **Keep one short living ARCHITECTURE.md per system, plus one design doc per initiative** that is
   frozen once shipped. Wrong docs hurt agents more than missing ones (section 4).
8. **Small work needs observable acceptance criteria, exact commands and a scope boundary**, not a
   detailed step list. A poor plan did worse than no plan (section 5).
9. **Review in a fresh session that sees only the document, once.** It beat same-session review, but
   by a small margin and with low recall, so the author still decides (section 6).
10. **The earlier file is mostly right.** Five claims need correcting, the most consequential being
    Spec Kit's marker rule and "design docs are updated in place" (section 1).

---

## 1. Checking the earlier file

| Claim in design-doc-practices.md | Verdict | What the source says |
| --- | --- | --- |
| Spec Kit: mark every ambiguity, never guess | **Outdated** | [spec-driven.md](https://github.com/github/spec-kit/blob/main/spec-driven.md) still says so, but the [command template](https://raw.githubusercontent.com/github/spec-kit/main/templates/commands/specify.md) that runs says "Make informed guesses", record them as assumptions, and use a "Maximum 3 [NEEDS CLARIFICATION] markers total", prioritised "scope > security/privacy > user experience > technical details". |
| Google design docs are updated in place | **Overstated** | Before shipping, "definitely update the doc". Afterwards changes tend to go into new, linked documents ([Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/)). Google's [documentation guide](https://google.github.io/styleguide/docguide/best_practices.html) says implemented design docs "should serve as archives of these decisions, not as half-correct docs". |
| Google recommends a system-context diagram | **Mildly overstated** | "In many docs a system-context-diagram can be very useful." The outright recommendation is [C4's](https://c4model.com/diagrams/system-context). |
| Two C4 diagrams are enough | **Right, incomplete** | The [quote](https://c4model.com/diagrams) holds. C4 also marks the [deployment diagram](https://c4model.com/diagrams/deployment) as recommended, and advises against [code diagrams](https://c4model.com/diagrams/code) in long-lived documentation. |
| C4 notation: title, key, labelled one-way arrows | **Right, incomplete** | [Notation](https://c4model.com/diagrams/notation) also asks for each element's type and a short description, the technology of every container, and the protocol on links between containers. |
| ExecPlans: undated; self-contained, with decision log | **Outdated** | The [page](https://developers.openai.com/cookbook/articles/codex_exec_plans) is dated Oct 7, 2025 and labelled an "archived recipe". It requires more than the earlier file lists: observable acceptance, exact commands with expected output, repo-relative paths, recovery steps, and end-state signatures. |
| Claude Code: interview, write a spec, start a fresh session | **Right, page rewritten** | [Best practices](https://code.claude.com/docs/en/best-practices) now adds a test for anything written down: "Could it find this by reading the code?" and "Would it actually go and look?" |
| "A doc with no trade-offs is not a design doc" | **Harder than the source** | Google says it "would probably have been a better idea to write the actual program right away". |
| Google length, non-goals, what to leave out | **Holds** | 10 to 20 pages for a larger project, 1 to 3 for a "mini design doc". Pasting formal schemas is discouraged "in most cases"; sketching an API is encouraged. |
| arc42's 12 sections; Nygard's fields and length; Böckeler's critique | **Holds** | [arc42](https://arc42.org/overview), [Nygard](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions), [Böckeler](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html). |

"Google says" rests mostly on one engineer's blog post. Google's own [SWE book](https://abseil.io/resources/swe-book/html/ch10.html)
backs the core of it. I did not recheck HashiCorp, Squarespace, DACI, Uber or the Y-statement.

**Rec:** in the skill, replace "mark everything" with: resolve low-stakes gaps as stated assumptions,
and keep markers for gaps that would change scope, security, data or a contract.

## 2. A new system

What the main sources add beyond a feature design doc:

- **Constraints.** arc42 wants the architect to know "where they are free in their design decisions
  and where they must adhere to constraints" ([section 2](https://docs.arc42.org/section-2/)).
- **Quality goals.** The "top three (max five)", each with a concrete scenario
  ([section 1](https://docs.arc42.org/section-1/)). A scenario has a stimulus and a response, and
  its response measure "includes a metric and a threshold"
  ([SEI](https://www.sei.cmu.edu/documents/1288/2020_005_001_650490.pdf)). "Fast" is not a goal;
  "a search over 10,000 items returns in under 300 ms" is.
- **Building blocks.** arc42 calls this view "mandatory for every architecture documentation". Each
  block has a name, responsibility, interfaces and code location
  ([section 5](https://docs.arc42.org/section-5/)).
- **Data model.** arc42 suggests documenting at least the domain data model
  ([section 8](https://docs.arc42.org/section-8/)). C4 does not cover it and points to
  complementary diagrams ([FAQ](https://c4model.com/faq)). In one benchmark, data-layer defects
  drove about 48% of agents' logic failures ([Constraint decay](https://arxiv.org/html/2605.06445)).
- **Runtime and failure.** A few representative scenarios, including errors
  ([section 6](https://docs.arc42.org/section-6/)). Google's
  [launch checklist](https://sre.google/sre-book/launch-checklist/) asks "How to detect when backends
  die, and what to do when they die", plus timeouts, retries, backup and restore.
- **Security.** Four questions, starting with "What are we working on?" and "What can go wrong?",
  applied at design time, with a response for every threat
  ([OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html)). OWASP
  also asks for a view of trust boundaries, data flows and data stores.
- **Stack and strategy.** Technology choices and how each quality goal will be met
  ([section 4](https://docs.arc42.org/section-4/)). Left unstated, agents choose frameworks and
  infrastructure on their own, often unreviewed ([Vibe architecting](https://arxiv.org/html/2604.04990v1)).

The closest published minimum for this case is arc42's
[Architecture Inception Canvas](https://canvas.arc42.org/architecture-inception-canvas), made for
systems built from scratch: business case, functional overview, three quality goals, business
context, organisational and technical constraints, architecture hypotheses, and risks.

The cloud frameworks ([AWS](https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html),
[Azure](https://learn.microsoft.com/en-us/azure/well-architected/pillars)) work better as a list of
concerns to check than as sections. [ISO 42010](http://www.iso-architecture.org/ieee-1471/cm/) and
SEI's [Views and Beyond](https://www.sei.cmu.edu/library/views-and-beyond-collection/) prescribe no
fixed set: views follow from who will use them and for what.

**Rec: essential and conditional for a solo developer.**

| Essential | Conditional | Trigger |
| --- | --- | --- |
| Context diagram and external systems | Container diagram | More than one deployable or data store |
| Constraints and invariants | Deployment view | More than one machine or environment, or managed services |
| 3 to 5 quality scenarios | Threat table | Login, personal data, money, untrusted input, or a public endpoint |
| Building blocks, with the data each owns | Observability | It runs unattended, or others depend on it |
| Contracts between blocks and with the outside | Capacity and cost | Paid services, usage-based pricing, or a stated load |
| Main flow and its failure behaviour | Crosscutting rules | The same rule binds two or more blocks |
| Stack, with the reason for each choice | Backup and restore | It holds data that cannot be recreated |
| Initial code structure (top level only) | Glossary | Domain terms not yet in the project's glossary |

Trust boundaries are always worth one sentence, even if it says "single user, local only".

## 3. A change to an existing architecture

| What the doc must answer | Source |
| --- | --- |
| Does it change any default behaviour? Can it be disabled once enabled? What happens when it is re-enabled? | [Kubernetes KEP](https://raw.githubusercontent.com/kubernetes/enhancements/master/keps/NNNN-kep-template/README.md) |
| "How can a rollout or rollback fail? Can it impact already running workloads?" "What specific metrics should inform a rollback?" | KEP |
| What happens while old and new versions run together (version skew)? | KEP |
| What if a dependency is down? For each failure mode: detection, mitigation, diagnostics, tests | KEP |
| What is the impact and severity for existing code? How could a malicious user exploit it? | [PEP 12](https://peps.python.org/pep-0012/) |
| "Why should we *not* do this?" What is the impact of not doing it? How does it interact with other features? | [Rust RFC](https://raw.githubusercontent.com/rust-lang/rfcs/master/0000-template.md) |
| How do the trade-offs affect performance and security? | [Oxide RFD 1](https://rfd.shared.oxide.computer/rfd/0001) |

- **Data and contracts change in three steps**: expand, migrate, contract
  ([Parallel change](https://martinfowler.com/bliki/ParallelChange.html)). Each step can ship alone.
- **Rollback is hardest where there is state.** Azure warns that "Rolling back changes, especially
  database, schema, or other stateful component changes, can be complex"
  ([safe deployments](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/safe-deployments)).
- **Agents struggle to infer conventions.** On 20 feature tasks in existing layered codebases, only
  one model passed more than half ([Constraint decay](https://arxiv.org/html/2605.06445))
  **[measured]**. Böckeler saw an agent ignore notes that classes already existed, and duplicate them.
- **None of these templates has a section for invariants.** That comes from matklad and from the
  measured results in section 5.

**Rec:** a change doc describes the delta, not the whole system. It has five parts: current to
target (before and after diagrams when structure moves); **what must not change**, as numbered
invariants; what it touches (callers, stored data, jobs, external consumers); compatibility and
migration; rollout and rollback, naming the point of no return. The last two apply only when
data, a contract or a running system is affected.

## 4. A living document or one per initiative

**(A)** an always-current ARCHITECTURE.md plus one design doc per change. **(B)** only the design docs.

**Staleness is common.**

- In a survey of 147 practitioners, architecture documentation was most often outdated and updated
  "only with strong delays" ([Fraunhofer IESE, 2013](https://www.iese.fraunhofer.de/content/dam/iese/dokumente/alte-dateien/study_software_architecture_documentation_for_developers_survey-en-fraunhofer_iese.pdf)) **[measured]**.
- 23% of 356 repositories with AI configuration files contained references to code that no longer
  exists ([2606.09090](https://arxiv.org/html/2606.09090)) **[measured]**.

**A wrong document hurts an agent more than a missing one.**

- Incorrect documentation greatly hindered models' understanding of code; missing documentation did
  not significantly affect it ([2404.03114](https://arxiv.org/abs/2404.03114v1), older models)
  **[measured] [abstract only]**.
- When docs had drifted from an API, 12 of 12 agent runs returned a wrong result and reported
  success ([GitBook](https://www.gitbook.com/research/docs-defect-experiment)) **[measured]**. The
  study is a vendor's, its agents had no source code, and the API was built not to reveal errors.

**Upkeep is affordable only if the document is small.** One developer on a 108,000-line project
spent 1 to 2 hours a week maintaining agent documentation, and still found staleness "the primary
failure mode" ([Codified context](https://arxiv.org/html/2602.20478)) **[measured, one project]**.

**Usefulness to agents is disputed.**

- Context files did not generally improve success and raised cost by over 20%; overviews "are not
  helpful" ([2602.11988](https://arxiv.org/html/2602.11988)) **[measured]**. The authors still find
  such files useful "for specifying non-standard coding practices".
- An architecture description cut navigation steps by 33 to 44%
  ([2604.13108](https://arxiv.org/pdf/2604.13108)) **[measured]**: one author, 24 tasks. It measured
  navigation, not success.

**What practitioners do.**

- matklad recommends the file for projects of roughly 10,000 to 200,000 lines. Include only things
  "unlikely to frequently change", and call out invariants, which are often "expressed as an absence
  of something" ([ARCHITECTURE.md](https://matklad.github.io/2021/02/06/ARCHITECTURE.md.html)).
- OpenAI's team keeps a short AGENTS.md that points to ARCHITECTURE.md and an indexed folder of
  design docs, policed by linters and a cleanup agent
  ([Harness engineering](https://openai.com/index/harness-engineering/)) **[advice, case report]**.
- KEP and Oxide both send significant changes to a new document instead of rewriting the old one.
- Claude Code's best practices list "Describe your architecture and file layout in `CLAUDE.md`"
  among the things to stop doing, because Claude reads the repo itself. The
  [memory page](https://code.claude.com/docs/en/memory) still lists "project architecture" as a use.

**Rec: choose A, kept lean.**

- **ARCHITECTURE.md**, about one to two pages: context, building blocks and boundaries, numbered
  invariants, crosscutting rules, stack with reasons, and links to design docs and ADRs. No file
  tree and no feature detail. Name modules, don't link to them.
- **Seeding**: when a new system ships, distil the file from its design doc.
- **Upkeep**: change it in the same PR that changes a boundary, invariant or contract. matklad says
  a review twice a year is enough; Google says to update docs with the code. The same PR wins here
  because an agent makes that edit cheap.
- **Loading**: mention it in CLAUDE.md with when to read it. Don't import it: imports load every session.
- **Design docs**: edit until shipped, then freeze with status `Implemented` and a date. A later
  change gets a new doc, and the old one gets a "superseded by" link.

The main reason is that B leaves the current architecture spread over several historical documents.
An agent must then work out which statements still hold, and the evidence says it will trust the
wrong ones. This inference is mine; no study compares A with B.

**What would change it.** Choose B for a throwaway project, one under about 10,000 lines, or if the
file will not be updated in the same PR: a stale file is worse than none. With several contributors
or many parallel agents, keep A and add automated checks.

## 5. Context for the implementing agent

### What was measured

| Finding | Evidence | Caveat |
| --- | --- | --- |
| Explicit obligations help | Constraints, invariants, negative requirements, edge cases, tie-breaking and exception rules cut hidden-test failures by 47.2%, against 8.7% for light structure ([2611.20195](https://arxiv.org/pdf/2611.20195)) | 72 people, small Python tasks, an older chat model. The adjusted effect was not significant after correction for multiple tests. |
| Architecture guidance improves conformance | Constraint compliance rose from 3.0 to 8.0 with architecture prose instead of requirements only ([2608.21747](https://arxiv.org/pdf/2608.21747)) | One system, three runs per cell, scored by an LLM |
| Format matters little on strong models | Prose 8.42, Mermaid plus constraints 8.50, at 2.4 times the tokens (same paper). Weaker models gained from typed contracts. | Same |
| ADRs make violations detectable | F1 of 0 without ADRs, 0.675 with prose, 0.746 with structured constraints ([ADR-Control](https://aclanthology.org/2026.inlg-long.15.pdf)) | Pilot, 5 tasks |
| Docs plus a plan beat docs alone | Architecture docs improved conformance; a plan added correctness and modularity ([Cervantes et al.](https://conf.researchr.org/details/icse-2026/designing-2026-papers/2/Improving-LLM-assisted-code-generation-through-the-use-of-architectural-documents-and)) | **[abstract only]** |
| More structural constraints, more failures | About 27 points lost from none to full ([2605.06445](https://arxiv.org/html/2605.06445)) | Measures the difficulty of the constraint, not of writing it down |
| A bad plan is worse than none | A standard plan helped; a subpar one did worse than no plan, and extra early phases could hurt ([2604.12147](https://arxiv.org/abs/2604.12147)) | Workflow plans for bug fixing, not design docs |
| Very many instructions degrade | Best models followed 68% of 500 instructions ([IFScale](https://arxiv.org/abs/2507.11538)) | Older models **[abstract only]** |
| Pointers may never be followed | A docs index placed in AGENTS.md scored 100%. A skill scored 53%, the same as no docs, and 79% when explicitly pointed to ([Vercel](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals)) | Vendor's own evaluation |
| Diagram images are read poorly | Best vision model 70% on architecture diagrams ([SADU](https://arxiv.org/abs/2604.04009)) | Images, not Mermaid text **[abstract only]** |

Length alone is a weak worry at this size. In 1,650 Claude Code sessions, a configuration file of 25
to 500 lines made no detectable difference to compliance with one simple rule, and neither did a
contradiction in an adjacent file ([2605.10039](https://arxiv.org/abs/2605.10039)). Long-context
studies such as [NoLiMa](https://arxiv.org/abs/2502.05167) **[abstract only]** report large losses at 32,000 tokens; a
4,000-word doc is roughly 5,000 to 6,000.

Contradictions are still a risk. Across 10,835 trials no order of precedence held throughout, but
user messages ranked near the top and repository files near the bottom
([Where a Conflict Arrives](https://neurips.cc/virtual/2026/168953)) **[abstract only]**. So the
launch prompt should name the design doc as the authority.

### What vendors advise

- **Keep the design high-level.** Anthropic limited its planner to context and high-level design,
  because errors in granular detail "would cascade into the downstream implementation". It
  constrains deliverables and lets the agent find the path
  ([harness design](https://www.anthropic.com/engineering/harness-design-long-running-apps)).
- **Give it a check to run**, and state what is out of bounds
  ([Claude Code](https://code.claude.com/docs/en/best-practices)).
- **State the why** ([prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)).
  I found no controlled measurement of this one.
- **Be brief but sufficient**: "minimal does not necessarily mean short"
  ([context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)).
- **Commands first, one real example over explanation**
  ([GitHub, 2,500 repositories](https://github.blog/ai-and-ml/github-copilot/how-to-write-a-great-agents-md-lessons-from-over-2500-repositories/)).
  This describes good files; it is not an experiment.

### Rec: where each thing goes

| Content | Home |
| --- | --- |
| Commands and conventions for every session | CLAUDE.md |
| Rules with no exceptions | A hook, linter or test, then named in the doc |
| Slow-changing boundaries, invariants, stack | ARCHITECTURE.md |
| This initiative's decisions, constraints, contracts | The design doc |
| Acceptance criteria and phases | The spec and tickets for large work; the design doc for small work |

- **Inline what the agent must obey; link what it may consult.** A constraint that lives only behind
  a link may never be read.
- **Phrase a prohibition with its alternative**: "Handlers must not query the database; they call the
  repository module." This satisfies both the measured value of negative requirements and
  Anthropic's advice to say what to do.
- **File paths**: leave them out of docs that feed a spec. Include them for small direct work, where
  the doc is used at once and prior art is worth pointing at.

**What small work needs in place of a spec:**

1. Acceptance criteria as observable behaviour, including at least one failure case.
2. Exact verification commands and the expected result.
3. Modules or files to change, prior art to copy, and what is out of bounds.
4. Phases only if each can be verified alone. Give the outcome of each, not its steps.

## 6. Iterating alone

- **Fresh context helps, modestly.** Reviewing in a new session with only the artifact scored F1
  28.6%, against 24.6% in the same session. Giving the reviewer the original prompt did not help
  (23.8%) ([Cross-Context Review](https://arxiv.org/html/2603.12123v1)) **[measured]**. One author,
  30 artifacts; most planted errors were still missed.
- **More rounds add noise.** Multi-turn review raised false positives by 62%, and precision fell from
  0.30 to 0.20 ([follow-up](https://arxiv.org/html/2603.16244v1)) **[measured]**.
- **Reviewers always find something.** Claude Code's docs advise asking only for gaps that affect
  correctness or the stated requirements **[advice]**.
- **Pre-mortem.** Assume the project has failed and list why. Klein reports that this kind of
  hindsight improved identifying reasons for outcomes by 30%
  ([copy of the 2007 HBR article](https://comprobo24.github.io/assignments/performing_a_project_premortem.pdf))
  **[secondary]** for the 1989 study. It was designed for teams with silent dissenters; I found no
  evidence for using it alone or with an AI.
- **ATAM's questions work without the workshop.** Take each quality scenario and ask which decision
  it is sensitive to, and which decision trades one quality for another
  ([SEI](https://www.sei.cmu.edu/documents/2021/2003_004_001_14150.pdf)). Applying it solo is my
  adaptation.
- **Record confidence.** Azure asks for the confidence level of each decision
  ([ADR guidance](https://learn.microsoft.com/en-us/azure/well-architected/architect-role/architecture-decision-record)).
- **Replace, don't append.** Spec Kit's [clarify step](https://raw.githubusercontent.com/github/spec-kit/main/templates/commands/clarify.md)
  puts each answer in the section it affects and must "leave no obsolete contradictory text".

**Rec: what goes where.**

| In the document | In the process |
| --- | --- |
| Open points, each with what would settle it | One fresh-context review, given the doc and the repo only |
| Status, reversibility and confidence per decision | Pre-mortem before finalising a new system or a hard-to-reverse change |
| Rejected options and why | ATAM-style questions on the top quality scenarios |
| Risks accepted on purpose | The author accepts or rejects each finding |
| A changelog of decisions that changed, one line each | The review transcript, which stays out of the doc |

**Rec: the doc is final when** no open point would change scope, data, security or a contract; every
goal has a way to check it; every constraint is stated once and nothing contradicts it; each
dependency has a decided failure behaviour; hard-to-reverse decisions name the option that lost; one
fresh review has been answered; and the author confirms.

## 7. Scaling, and how these documents fail

| Mechanism | Source |
| --- | --- |
| Same steps, terser: a 1 to 3 page mini doc for increments | [Google](https://www.industrialempathy.com/posts/design-docs-at-google/) |
| Sections required by stage: rollback at alpha, rollout and monitoring at beta | KEP |
| Effort "commensurate with the risks faced by your project" | [Fairbanks](https://www.methodsandtools.com/archive/agilearchi.html) |
| "Please don't fill in everything" | [arc42 FAQ](https://faq.arc42.org/questions/B-1/) |

Known failure modes, and the counter to put in the skill:

- **Template filling.** Fairbanks warns that standard templates can steer developers to activities
  that don't match their risks. *Counter:* include conditional sections only on their trigger.
- **False completeness.** When agents draft the spec, "completeness makes everything look very
  controlled and defined" while adding material to review (the O'Reilly article below). *Counter:* one line, "Considered and not applicable", naming the triggers that did not fire.
- **Repetitive markdown.** Böckeler's small bug became 4 user stories with 16 acceptance criteria;
  she would "rather review code than all these markdown files". *Counter:* one home per fact, and no
  acceptance criteria in a doc that feeds a spec.
- **A second codebase.** An O'Reilly author argues a change spec should be "temporary by default",
  with lasting facts moving into code, tests and policies
  ([article](https://www.oreilly.com/radar/when-ai-writes-the-code-specifications-need-an-exit-strategy/)).
  *Counter:* freeze on ship.
- **Big design up front.** Wrong detail propagates into the build (Anthropic, section 5). *Counter:* decide what is hard to reverse, leave
  the rest to the implementer, and send unknowns to a spike.

**Rec: profiles.** The word limits are judgement; no source gives one for agent-read docs.

| Profile | When | Limit |
| --- | --- | --- |
| New system | No existing architecture to respect | 4,000 words |
| Change | Touches a boundary, contract, stored data or hard-to-reverse choice | 2,500 words |
| Small, direct to agent | One session's work, no hard-to-reverse decision | 800 words |
| No doc | The diff can be described in a sentence | none |

## 8. Section matrix

**R** required, **C** conditional, **-** omit.

| Section | New system | Change | Small direct | Source | What the agent uses it for |
| --- | --- | --- | --- | --- | --- |
| Summary | R | R | R | Rust, Google | Orientation |
| Context | R | R | C: not evident from the code | Google, Nygard | Judging cases the doc didn't foresee |
| Goals and non-goals | R | R | R: non-goals as "out of bounds" | Google | Knowing where to stop |
| Constraints and invariants | R | R | R | arc42 2, matklad, 2611.20195 | Hard limits, and what to test |
| Quality scenarios | R: 3 to 5 | C: a quality target moves | C: same | arc42 1 and 10, SEI | Choosing between valid implementations |
| System context diagram | R | C: an external system changes | - | C4, arc42 3 | Finding the edges |
| Container diagram | C: over one deployable or store | C: same | - | C4 | Placing code in the right unit |
| Building blocks | R | R: only those touched | C: over one module | arc42 5 | Placing responsibilities |
| Current to target delta | - | R | C: structure moves | KEP, Google | Knowing what to remove as well as add |
| Data model and ownership | R if it stores data | C: schema or owner changes | C: same | arc42 8, 2605.06445 | Schema, and who may write |
| Contracts | R | C: a contract changes | C: same | ExecPlans, 2608.21747 | Fixed signatures between tasks |
| Main flow | R | C: prose can't make it clear | - | arc42 6 | Integration order |
| Failure behaviour | R | R | R: one case at least | SRE, KEP | Error paths and their tests |
| Trust boundaries and threats | R: a sentence; table on trigger | C: new input, role or data | C: same | OWASP, PEP 12 | Validation and authorisation points |
| Stack and why | R | C: new dependency | C: same | arc42 4 | Not substituting its own choice |
| Code structure | R: top level | C: new module | R: files to touch | Spec Kit, ExecPlans | Where files go |
| Crosscutting rules | C: binds two or more blocks | C: rule changes | - | arc42 8 | Consistency between tasks |
| Deployment | C: over one machine or environment | C: topology changes | - | C4, arc42 7 | Config and infrastructure work |
| Observability | C: runs unattended | C: rollback needs a signal | - | SRE, KEP | What to log and measure |
| Capacity and cost | C: paid or stated load | C: cost moves | - | AWS, Azure, Oxide | Limits and quotas |
| Compatibility and migration | C: replaces something | C: data or contract changes | C: same | PEP 12, Parallel change | Order of steps |
| Rollout and rollback | C: has users at launch | C: live system or data | C: same | KEP, Azure | Flags, sequence, undo |
| Decisions with lost options | R | R | C: a real alternative existed | Nygard, Google | Not reopening settled choices |
| Who it serves | R | C: user behaviour changes | - | Needed by `/create-spec` | User stories |
| Testing approach | R | R | R: exact commands | Claude Code, ExecPlans | Proving the work |
| Acceptance criteria | - (spec) | - (spec) | R | 2611.20195, ExecPlans | Definition of done |
| Phases | C: build order matters | C: migration steps | C: each verifiable alone | ExecPlans, 2604.12147 | Checkpoints |
| Risks and open points | R | R | C: any exist | arc42 11, KEP | When to stop and ask |
| Glossary | C: new domain terms | C: same | - | arc42 12 | Naming |
| Changelog | C: a decision changed in review | C: same | - | ExecPlans | Not needed to build; for the author |

A change that goes straight to an agent uses the small profile, plus any change section whose
trigger fires.

## 9. Gap analysis of the current template

Finding numbers refer to the summary.

| Current element | Verdict | What to do | Finding |
| --- | --- | --- | --- |
| Summary, Context, Goals and non-goals | **Keep** | | 4 |
| Decision blocks: forces, losing options, choice, cost, reversibility, depends on | **Keep** | Add a confidence level | 9 |
| One home per fact; ripple through "Depends on" | **Keep** | | 7 |
| Mermaid as text; before and after figures | **Keep** | | 6 |
| Constraints as one clause inside Context | **Change** | Own section, numbered `C1…`, including "must not" with its alternative | 1, 2 |
| (nothing) Quality scenarios | **Add** | 3 to 5, each with a metric and threshold | 5 |
| (nothing) Building blocks, data ownership, contracts | **Add** | One table: name, responsibility, data owned, interface | 5 |
| (nothing) Failure behaviour | **Add** | One row per dependency or risky step: what happens, what the user sees | 1, 5 |
| (nothing) Trust boundaries, stack, deployment, operations | **Add** | By trigger, except one sentence on trust boundaries and the stack for new systems | 5 |
| (nothing) Delta, compatibility, migration, rollback | **Add** | Change profile only | 6 |
| (nothing) Acceptance criteria, commands, files, out of bounds | **Add** | Small profile only | 8 |
| "Keep every heading" | **Remove** | Replace with profiles, triggers, and "Considered and not applicable" | 4 |
| Reader: "a reviewer who was not in the grilling" | **Change** | The author, then an agent that reads only this file | 9 |
| Reviewers and Decide by, in the header | **Remove** | Optional, when someone else reviews | 9 |
| "Decisions needed" table, with a "From" column | **Change** | "Open points": what is open, what depends on it, what would settle it | 9 |
| `Not yet discussed` marker | **Change** | Only for gaps that change scope, security, data or a contract; others become stated assumptions | 10 |
| Diagram rules | **Change** | Add title, element type, technology and protocol; deployment diagram on trigger | 10 |
| Who it serves | **Change** | Conditional: skip in the small profile | 4 |
| Testing approach | **Change** | Each goal and constraint maps to a check | 1, 8 |
| Smaller decisions | **Change** | Drop when empty; list only what an implementer might otherwise do differently | 3 |
| Statuses: In review, Accepted, Abandoned | **Change** | Add Implemented and Superseded by | 7 |
| Review pass, built for returning reviewer comments | **Change** | Add one fresh-context review, a pre-mortem on trigger, and the readiness list | 9 |
| 10 to 15 minutes, about 2,500 words | **Change** | Limit per profile | 4 |

**Effects outside the template.** `/create-spec` needs mapping rows for the new sections: constraints
and invariants to its Constraints and Invariants, quality scenarios to non-functional requirements,
failure behaviour to acceptance criteria, contracts to implementation decisions, and migration to
Rollout and migration. The spec template already has every one of those headings. Something must also
own creating and updating ARCHITECTURE.md; no current skill that I read does.

**If only three things change:** add numbered constraints and invariants, add failure behaviour, and
replace "Keep every heading" with profiles.

---

## Where the sources disagree

- **Self-contained or linked.** ExecPlans forbids pointing to "the architecture doc". Anthropic and
  OpenAI favour short files with pointers. The rule "inline what binds, link what informs" is mine.
- **Do overviews help?** Not for task success (2602.11988); yes for navigation (2604.13108).
- **Do context files cost more?** Over 20% more (2602.11988), or 28.64% less median runtime
  ([2601.20404](https://arxiv.org/abs/2601.20404), **[abstract only]**). They measure different things on different tasks.
- **More explicit constraints, or fewer?** Stating obligations helps (2611.20195); having more
  structural constraints hurts (2605.06445). Both hold: write down the ones that exist, and avoid
  inventing any.
- **Negative requirements.** Associated with correctness (2611.20195); Anthropic's prompting guide
  prefers saying what to do.
- **Edit or append.** Azure and [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html)
  keep accepted ADRs append-only. Google edits until shipped; Oxide allows corrections to published RFDs.
- **C4's author prefers** [model-based tools](https://c4model.com/ai) to Mermaid for AI-generated
  diagrams. For a solo Markdown workflow, Mermaid costs less, so I keep it.

## Not verified

- No study compares a living architecture file with per-initiative docs, tests whole design docs with
  current Claude models, or measures solo pre-mortems. Sections 4, 6 and 7 rely on inference there.
- I found no direct test of Mermaid against prose for reading comprehension; 2608.21747 compares
  their effect on generated code.
- Effect sizes in Cervantes et al. (abstract only), and the 1989 study behind Klein's 30%.
- The ISO 42010 standard is paywalled; I read its editors' site. Google Cloud's framework was only
  skimmed and supports no claim here.
- MADR and the earlier file's HashiCorp, Squarespace, DACI, Uber and Y-statement claims were not
  rechecked.

## Sources read

Linked inline above. By type:

- **Design doc and decision formats:** Google (blog post, SWE book chapter 10, documentation guide),
  Rust RFC, Kubernetes KEP, PEP 12, Oxide RFD 1, Nygard, AWS and Azure ADR guidance.
- **Architecture:** arc42 (overview, sections 1 to 12, FAQ, Inception Canvas), C4 (diagrams,
  notation, FAQ, AI), SEI (scenarios, ATAM, Views and Beyond), ISO 42010 site, AWS and Azure
  well-architected, OWASP, Google SRE, Fairbanks, matklad, Fowler's site (Parallel change, Böckeler).
- **Agents, vendor:** Claude Code (best practices, memory), Anthropic (context engineering, harness
  design, prompting guide), OpenAI (ExecPlans, harness engineering), GitHub (Spec Kit, AGENTS.md
  analysis), Vercel, GitBook, O'Reilly.
- **Agents, studies:** arXiv 2404.03114, 2502.05167, 2507.11538, 2601.20404, 2602.11988, 2602.20478,
  2603.12123, 2603.16244, 2604.04009, 2604.04990, 2604.12147, 2604.13108, 2605.06445, 2605.10039,
  2606.09090, 2608.21747, 2611.20195; ADR-Control (INLG 2026); Cervantes et al. (ICSE 2026 workshop);
  Where a Conflict Arrives (NeurIPS 2026).
- **Other:** Fraunhofer IESE survey, Klein's pre-mortem article.
