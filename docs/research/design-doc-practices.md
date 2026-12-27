# Design doc practices

Research notes for the `to-design-doc` skill, which writes a design doc after a grilling. The doc
is shared with reviewers so they can weigh in on open architecture decisions, and once settled
it is the input to `/to-spec`.

Researched 2026-11-26 by a research subagent reading the sources listed at the end. The claims
below are its findings; I have not re-read each source myself.

Extended and corrected on 2026-12-26 by
[architecture-doc-practices.md](architecture-doc-practices.md): its section 1 lists the claims
here that turned out to be outdated or overstated.

- **[unverified]** marks claims the research could not check against a source it fetched.
- **Rec:** marks a choice made for the skill, as opposed to evidence.

---

## Summary

1. **Six sections recur in almost every template**: summary, context, goals and non-goals,
   proposed design, alternatives considered with rationale, and open questions.
2. **A decision is recorded as context → options → decision → consequences**, in full sentences.
   This is Nygard's ADR shape; MADR adds the options and their trade-offs explicitly.
3. **Two diagrams are enough for most designs**: C4's system context and container diagrams.
   Sequence-style diagrams are for the few flows that need them.
4. **A doc with no trade-offs is not a design doc.** Google calls that an "implementation
   manual" and says to write the code instead.
5. **For agent consumption, the doc must stand alone**: a fresh session builds from the written
   doc, so terms are defined, assumptions are stated, and unresolved points are marked inline.

---

## 1. Sections

**Essential**, present in nearly every source:

| Section | What the sources say |
| --- | --- |
| Summary | One or two paragraphs so a reader can stop early: Rust "Summary" ([template](https://raw.githubusercontent.com/rust-lang/rfcs/master/0000-template.md)), HashiCorp "Overview" ([template](https://www.hashicorp.com/how-hashicorp-works/articles/rfc-template)). |
| Context / background | Value-neutral facts and forces. HashiCorp's test: a newcomer gets full context from this section plus its links. |
| Goals and non-goals | Google: non-goals are things that could reasonably be goals but are deliberately excluded, not negated goals ([Design Docs at Google](https://www.industrialempathy.com/posts/design-docs-at-google/)). |
| Proposed design | Overview first, then detail, with the focus on trade-offs (Google). |
| Alternatives considered | Google calls it one of the most important sections. Rust has "Rationale and alternatives", including the impact of not doing it. HashiCorp keeps "Abandoned ideas" in the doc with the reason, instead of deleting them. |
| Open questions | Rust splits them: resolve before merge, resolve during implementation, out of scope. |

**Optional**, included when relevant: cross-cutting concerns such as security, privacy and
observability (Google; [arc42](https://arc42.org/overview) section 8); drawbacks, prior art and
future possibilities (Rust); dependencies and operational work
([Squarespace](https://engineering.squarespace.com/blog/2019/the-power-of-yes-if)); testing,
rollout and metrics (Uber, via
[Pragmatic Engineer](https://blog.pragmaticengineer.com/rfcs-and-design-docs/)); glossary, risks
and technical debt (arc42 sections 12 and 11); header metadata with owner, status, approvers and
dates (HashiCorp, Squarespace).

**Rec:** the skill's template keeps the six essential sections and adds three. "Decisions
needed" sits second, so a reviewer who reads one screen learns what they are asked to decide.
"Who it serves" and "Testing approach" exist because `/to-spec` needs actors for user stories
and a testing seam, and it reads nothing but the doc.

## 2. Recording decisions

- **Core fields**: Title, Status, Context, Decision ("We will…"), Consequences, all of them and
  not only the positive ones
  ([Nygard](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)).
- **MADR 4.0.0 adds** decision drivers, considered options, a per-option "Good / Neutral / Bad,
  because…" list, and Confirmation (how compliance is checked). The outcome is worded
  `Chosen option: "X", because …` ([MADR](https://adr.github.io/madr/)).
- **Y-statement**: "In the context of…, facing…, we decided for… (and against…), to achieve…,
  accepting that…"
  ([DPR](https://socadk.github.io/design-practice-repository/artifact-templates/DPR-ArchitecturalDecisionRecordYForm)).
  **[unverified]**: the exact canonical wording; the template is an image on the page that was
  read.
- **Statuses** differ by source:

  | Source | Statuses |
  | --- | --- |
  | Nygard | proposed, accepted, deprecated, superseded |
  | MADR | the above plus rejected |
  | [AWS](https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html) | Proposed, Accepted, Rejected, Superseded |
  | HashiCorp RFC | WIP, In-Review, Approved, Obsolete |
  | [Oxide RFD](https://rfd.shared.oxide.computer/rfd/0001) | prediscussion, ideation, discussion, published, committed, abandoned |

- **Where decisions live**: [adr.github.io](https://adr.github.io/) and AWS define the decision
  log as the collection of ADRs, one file per decision. [arc42 section 9](https://docs.arc42.org/section-9/)
  also allows an in-document list or table "ordered by importance and consequences", or a
  section per decision.
- **Changing a decision**: AWS makes an accepted ADR immutable, and a new ADR supersedes it.
  Rejected ADRs keep their reason, so the topic is not re-argued. Google design docs and
  published Oxide RFDs are updated in place.
- **Presenting open decisions**:
  - Oxide lists the viable options with benefits and drawbacks, the reasoning, then the
    determination.
  - [Atlassian DACI](https://www.atlassian.com/team-playbook/plays/daci) uses an options table
    (description, pros and cons, cost), exactly one Approver, a due date, and an Outcome filled
    in afterwards.
  - Squarespace approvers answer "yes" or "not yet", so a reviewer states what it would take
    ("Yes, if…").
  - [GitHub Spec Kit](https://github.com/github/spec-kit/blob/main/spec-driven.md) marks gaps
    inline as `[NEEDS CLARIFICATION: question]`, and none may remain at completion.
- **Reversibility**: Bezos's 2015 letter says irreversible decisions deserve slow deliberation
  and reversible ones should be made quickly by small groups
  ([letter](https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm)).

**Rec:** a decision in the skill's doc is a prose block in Nygard's order (forces, options that
lost, the choice, what we accept), with a table only for three or more options compared on the
same criteria, after DACI. Blocks are ordered by importance and dependency, after arc42.
Decisions live in the doc and are updated in place, after Google and Oxide; the hard-to-reverse
ones become ADRs afterwards through `/domain-modeling`. Tagging each decision with its
reversibility, and defaulting hard-to-reverse ones to "Proposed", is this skill's own use of
Bezos's framing; no source prescribes it. The `Not yet discussed` marker and the rule that none
may remain in an Accepted doc follow Spec Kit.

## 3. Readability

- **Length**: Google suggests 10–20 pages for a large project and 1–3 for a "mini design doc",
  and says to split the problem if it runs longer. Nygard keeps an ADR to one or two pages. AWS
  allows 10–15 minutes of reading at the start of an ADR review. HashiCorp names too much detail
  as the common pitfall
  ([writing practices](https://www.hashicorp.com/how-hashicorp-works/articles/writing-practices-and-culture)).
- **Prose over fragments**: Nygard wants full sentences in paragraphs, with bullets for visual
  style only. OpenAI's ExecPlans say "Prefer sentences over lists"
  ([cookbook](https://developers.openai.com/cookbook/articles/codex_exec_plans)). Google keeps
  goals and non-goals as short bullets.
- **Leave out**: code and pseudo-code unless the algorithm is novel, pasted interface or schema
  definitions, and the obvious (Google). Link to prior docs instead of repeating them
  (HashiCorp).
- **Diagrams**: Google recommends a system context diagram. C4 says "the system context and
  container diagrams are sufficient for most software development teams"
  ([diagrams](https://c4model.com/diagrams)), and that dynamic diagrams should be used
  "sparingly to show interesting/recurring patterns"
  ([dynamic](https://c4model.com/diagrams/dynamic)). C4 notation: every diagram has a title and
  a key, and every line is unidirectional and labelled specifically, not just "Uses"
  ([notation](https://c4model.com/diagrams/notation)).
- **Mermaid**: GitHub renders fenced `mermaid` blocks natively
  ([docs](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams)).
  **[unverified]**: no primary source on Mermaid readability practices was found.

**Rec:** the skill targets a 10–15 minute read and reports when a doc runs past it. It always
draws a system context diagram, a container diagram when the design spans more than one
deployable or module, and a sequence diagram only for a flow prose cannot make clear.

## 4. Docs that agents consume

- **Claude Code best practices**: have the agent interview you, write the spec down, then start
  a fresh session to build from it. The spec is the written definition of done
  ([docs](https://code.claude.com/docs/en/best-practices)).
- **Spec Kit**: the spec holds what and why with no tech stack; the plan holds how. Requirements
  are numbered, user stories are independently testable, assumptions are stated, and every
  architectural decision traces back to a requirement.
- **Kiro**: requirements, then a design doc (architecture, sequence diagrams, error handling,
  testing strategy), then tasks. It also supports a design-first order
  ([docs](https://kiro.dev/docs/specs/)).
- **ExecPlans**: fully self-contained, every term of art defined, acceptance stated as
  observable behaviour, and a decision log that explains why.
- **A caution**: many repetitive markdown files create a review burden, agents do not reliably
  follow them, and one workflow does not fit all problem sizes
  ([Böckeler, martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)).

**Rec:** the skill writes one file, self-contained enough that the `/to-spec` session needs
nothing else, and it is invoked by hand only when a design has decisions worth circulating.

## 5. Where the sources disagree

- **Prose or structure**: Nygard, Amazon and ExecPlans favour prose. MADR is bullet-driven, and
  DACI wants an options table.
- **Mutability**: AWS ADRs are immutable once accepted. Google design docs and published Oxide
  RFDs are updated in place.
- **Where decisions live**: one ADR per file (MADR, AWS) or inside the document (Google's
  alternatives section, arc42's table).
- **Template rigidity**: Google says to use "whatever form makes the most sense". Squarespace
  uses an opinionated template. HashiCorp requires a core plus freeform sections.
- **Alternatives**: Google treats them as central. HashiCorp marks "Abandoned Ideas" optional.
- **What and how**: Spec Kit and HashiCorp (PRD, then RFC) keep them strictly apart. Kiro allows
  design-first, and Böckeler doubts the split holds in practice.

## Not verified

- Stripe's template: no content found.
- Sourcegraph's sections: second-hand through Pragmatic Engineer; the handbook redirected to
  Notion and was not read.
- The c4model.com home page and the Working Backwards PR/FAQ page were fetched but lacked the
  detail wanted. Claims that Amazon's press release is one page and that narrative beats bullets
  come from neither.
- The ExecPlans publication date: the page is marked archived and gives no date.

## Sources read

- https://www.industrialempathy.com/posts/design-docs-at-google/
- https://raw.githubusercontent.com/rust-lang/rfcs/master/0000-template.md
- https://rfd.shared.oxide.computer/rfd/0001
- https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions
- https://adr.github.io/madr/
- https://adr.github.io/
- https://socadk.github.io/design-practice-repository/artifact-templates/DPR-ArchitecturalDecisionRecordYForm
- https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/adr-process.html
- https://c4model.com/
- https://c4model.com/diagrams
- https://c4model.com/diagrams/dynamic
- https://c4model.com/diagrams/notation
- https://arc42.org/overview
- https://docs.arc42.org/section-9/
- https://blog.pragmaticengineer.com/rfcs-and-design-docs/
- https://newsletter.pragmaticengineer.com/p/software-engineering-rfc-and-design
- https://blog.pragmaticengineer.com/scaling-engineering-teams-via-writing-things-down-rfcs/
- https://engineering.squarespace.com/blog/2019/the-power-of-yes-if
- https://www.hashicorp.com/how-hashicorp-works/articles/rfc-template
- https://www.hashicorp.com/how-hashicorp-works/articles/writing-practices-and-culture
- https://www.sec.gov/Archives/edgar/data/1018724/000119312516530910/d168744dex991.htm
- https://www.aboutamazon.com/news/company-news/2017-letter-to-shareholders
- https://workingbackwards.com/resources/working-backwards-pr-faq/
- https://www.atlassian.com/team-playbook/plays/daci
- https://github.com/github/spec-kit/blob/main/spec-driven.md
- https://raw.githubusercontent.com/github/spec-kit/main/templates/spec-template.md
- https://raw.githubusercontent.com/github/spec-kit/main/templates/plan-template.md
- https://kiro.dev/docs/specs/
- https://kiro.dev/docs/specs/feature-specs/
- https://kiro.dev/docs/specs/best-practices/
- https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html
- https://developers.openai.com/cookbook/articles/codex_exec_plans
- https://code.claude.com/docs/en/best-practices
- https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams
