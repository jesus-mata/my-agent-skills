# Design doc template

Two readers: the author, who reviews the doc until the design is final, and later an agent that
has only this file and the repo.

## Writing rules

- Write about the design: what the system does, what we chose and why. The agent was not in the
  interview, so the doc stands without it. A choice reads "We chose…", whoever recommended it and
  however it was reached. The interview, and the writing of this doc, are named in one place
  only: the References entry for a context file.
- Give each fact one home. State it in the section that owns it, and elsewhere cite that section
  or its id (`C2`, `D3`).
- Write out what the implementer must obey, even when an ADR or `ARCHITECTURE.md` also says it. A
  link is for what they may want to consult; they may never open it.
- Leave out what the agent can read in the code. Describe the current system only as far as the
  change needs.
- Stop at the level of boundaries, contracts and behaviour. The implementer picks the rest, and a
  wrong detail here spreads through the build.
- Write full sentences in paragraphs. Lists and tables are for parallel items.
- Define a project term on first use, or use it as the glossary defines it.
- Name modules and interfaces. File paths belong only in a Direct doc, which is used before they
  go stale. A snippet belongs only where it encodes a decision more precisely than prose can: a
  schema, a state machine, a type shape.
- A section that is in, but has no source, keeps its heading and gets a marker in place of its
  body: `> **Not yet discussed:** <what is missing, and what in the design depends on it>`. When
  sources fill only part of it, the marker follows the part they fill.

## Sections

**Yes** means the section is always in. A condition means it is in when the condition holds. A
dash means it is out. Keep this order.

| Section | New system | Change | Direct |
| --- | --- | --- | --- |
| Summary | yes | yes | yes |
| Decisions needed | yes | yes | yes |
| Context | yes | yes | the reason is not evident from the code |
| Goals and non-goals | yes | yes | yes |
| Constraints and invariants | yes | yes | yes |
| Quality scenarios | yes | a goal depends on speed, availability, security or cost | same as Change |
| Proposed design | yes | yes | yes |
| · Current to target | - | yes | existing structure moves |
| · Building blocks | yes | yes, only those touched | more than one module changes |
| · Data | it stores data | stored data or its owner changes | same as Change |
| · Contracts | yes | a contract is added or changes | same as Change |
| · Stack | yes | a dependency or service is added | same as Change |
| · Code structure | yes, top level only | a new top-level module | yes, the files to touch |
| · Shared rules | one rule binds two or more blocks | such a rule is added or changes | - |
| · Deployment | more than one machine or environment, or managed services | the topology changes | - |
| Failure behaviour | yes | yes | yes |
| Security | yes | a new input, role, or kind of sensitive data | same as Change |
| Operations | it runs unattended, costs money by use, or holds data that cannot be recreated | what is monitored, paid for by use or backed up changes | - |
| Compatibility and rollout | it replaces something in use | a contract, stored data or default behaviour changes | same as Change |
| Decisions | yes | yes | a real alternative was weighed |
| Who it serves | yes | behaviour a user sees changes | - |
| Testing approach | yes | yes | yes |
| Acceptance criteria | - | - | yes |
| Build order | the order matters | the order matters | each phase can be verified alone |
| Risks and unknowns | yes | yes | there are any |
| Smaller decisions | there are any | there are any | there are any |
| References | yes | yes | there are any |

---

Copy everything below this line into the doc, keep the sections the table puts in, and replace
every `<...>`.

# <The thing being built or changed>

**Status:** In review · **Profile:** <New system | Change | Direct> · **Author:** <`git config user.name`> · **Date:** <YYYY-MM-DD>

<Add to the header line only when they exist: `**Reviewers:** <names>`, `**Decide by:** <date>`,
`**Supersedes:** <link to the earlier design doc>`.>

**Not applicable:** <each section whose condition did not hold, with the reason in a few words. It
shows the section was considered. Leave out the ones the table marks with a dash.>

## Summary

<Two paragraphs. First: the problem, and who has it. Second: the proposed answer in plain words.
A reader who stops here knows what is being proposed.>

## Decisions needed

<One row per Proposed and Open decision, most consequential first. When there are none, leave out
the sentence and the table. When there are no markers either, the section reads: "None. Every
decision in this doc is settled.">

A Proposed decision is chosen but hard to reverse, so it needs a sign-off. An Open one is
unresolved.

| Decision | Status | What would settle it | From |
| --- | --- | --- | --- |
| [D3. <title>](#d3) | Proposed | <sign-off, or the specific input> | <the person named for this decision; else "Reviewers" when the header has them; else "Author"> |

<Then one line per `Not yet discussed` marker, linking its section: what is missing.>

## Context

<What exists today and why it is a problem: the current behaviour, who is affected, how often.
Facts only; the proposal starts in "Proposed design".>

## Goals and non-goals

**Goals**

- <an outcome this design must achieve, stated so someone can tell whether it was met>

**Non-goals**

- <something that could reasonably be a goal and is deliberately excluded, with the reason when
  a source gives one. This is where the implementer learns to stop.>

## Constraints and invariants

<What the implementation must respect, and what must still hold once it ships. Each line can be
checked by a test or by reading the diff. A prohibition names what to do in its place.>

- **C1**: <"Handlers never query the database; they call the repository module."> <Where it comes
  from: an ADR, a contract, the platform, the author.>

## Quality scenarios

<Five at most, the ones that would make the design fail if missed. Each has a condition and a
number. A target that matters and has no number yet is a marker, not an invented figure.>

- **QS1** (<performance | availability | security | cost | …>): when <condition>, <the system
  does what>, within <metric and threshold>.

## Proposed design

<Diagrams first, each under a bold caption that says what it shows. Every node says what kind of
thing it is, every container names its technology, and every arrow points one way and is labelled
with what flows along it, plus the protocol between containers.

- New system, or a change that adds or drops an external system: a **system context** diagram, the
  system, the people who use it and the systems it talks to
- more than one deployable or data store: a **container** diagram
- a flow that prose cannot make clear: a **sequence** diagram
- an existing structure that moves: a **before** and an **after**, under "Current to target"
- "Deployment" is in: a **deployment** diagram there>

**Figure 1. System context: <what the figure shows>**

```mermaid
flowchart LR
  actor([<Actor><br/>person]) -->|<what they do>| system[<The system><br/>this design]
  system -->|<what it sends>| external[(<Name><br/>external system)]
```

<Then the walkthrough. Start with the shape of the design in one paragraph. Follow one real use
through it from start to finish. Where a decision shaped a part, cite it by id: "(D3)". Describe
the design as it stands if every Proposed decision is accepted, and say where an Open decision
would change it.>

### Current to target

<What is added, what changes and what is removed. Then what the change reaches: callers, stored
data, jobs, external consumers.>

### Building blocks

| Block | Responsibility | Data it owns | Interface |
| --- | --- | --- | --- |
| <name> | <the one thing it does> | <what only it may write, or "none"> | <how others use it> |

### Data

<The entities, their relations and what must be true of them, as far as they are decided. A
diagram or a schema when it is more precise than prose.>

### Contracts

<Each interface that someone outside the block depends on: inputs, outputs, errors, and who
depends on it.>

### Stack

| Choice | For | Why |
| --- | --- | --- |
| <technology, with its version when it matters> | <the job it does> | <the reason, or the decision id> |

### Code structure

<New system: the top-level modules and what goes in each. Change: the new module and where it
sits. Direct: the files to change, the existing code to copy the pattern from, and what stays
untouched. Look the paths up in the repo; one you cannot find is described by its role, for the
implementer to locate.>

### Shared rules

<Rules that several blocks follow the same way: error handling, authorisation, logging, money,
time.>

### Deployment

<What runs where, in which environments, and what each one needs configured.>

## Failure behaviour

<One row per external dependency and per step that can fail halfway. "What happens" is decided
behaviour; a failure nobody decided is the section's marker.>

| When | What happens | What the user or caller sees |
| --- | --- | --- |
| <the dependency is down, slow or wrong; the step stops halfway> | <retry, fall back, refuse, roll back> | <the observable result> |

## Security

<First sentence: where the trust boundary is, even when it is "single user, local only". Add the
table when there is login, personal data, money, untrusted input or a public endpoint.>

| What can go wrong | What the design does about it |
| --- | --- |
| <threat> | <the control and the block that applies it, or "accepted", with the reason> |

## Operations

<As they apply: what is logged and measured and what raises an alert; the expected load, the
limits and the cost at that load; what is backed up and how it is restored.>

## Compatibility and rollout

<Who or what breaks if this ships at once, and how that is avoided. For data and contracts, the
steps in order, each one able to ship alone: expand, migrate, contract. Then how to roll back,
what signal says to do it, and the point after which it is no longer possible.>

## Decisions

<One block per decision, in the format and order given in decision-block.md.>

## Who it serves

<One line per actor. The spec derives its user stories from these.>

- **<Actor>** needs <capability>, so that <benefit>.

## Testing approach

<What behaviour will be tested and at which seam (the highest one that exercises the design),
and the existing tests in the codebase that serve as prior art. Say which goals, constraints and
quality scenarios each seam proves, by id. One that nothing proves goes under "Risks and
unknowns". Direct: end with the exact commands to run and the result that means success.>

## Acceptance criteria

<Observable behaviour, including at least one failure. These and the commands above are the
definition of done.>

- [ ] **AC-1**: Given <precondition>, when <action>, then <observable result>.

## Build order

<Each phase as the outcome it leaves working and how to check it. The steps are the
implementer's.>

1. <outcome>. Check: <how>.

## Risks and unknowns

<Risks the human named, then the unknowns you noticed yourself, each written as the question it
leaves open. When there are neither: "None raised.">

- **<Risk or unknown>**: <what could go wrong or is not known, and what would settle or limit it>

## Smaller decisions

| # | Decision | Why |
| --- | --- | --- |
| S1 | <what was chosen> | <one line> |

## References

- <`ARCHITECTURE.md`, spike reports, ADRs, prior docs and the context files this doc was written
  from, each linked>
