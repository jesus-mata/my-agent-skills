# Design doc template

Copy everything below the line into the doc. Replace every `<...>`. Keep every heading, so each
design doc has the same shape.

The reader is a reviewer who was not in the grilling, and later an agent that reads only this
file to write the spec:

- Write about the design: what the system does, what we chose and why. The reader was not in
  the interview, so the doc stands without it. A choice reads "We chose…", whoever recommended
  it and however it was reached. The interview, and the writing of this doc, are named in one
  place only: the References entry for a context file.
- Give each fact one home. State it in the section that owns it, and elsewhere cite that section
  or the decision id.
- Write full sentences in paragraphs. Lists are for parallel items: goals, actors, risks.
- Define a project term on first use, or use it as the glossary defines it.
- Name modules and interfaces. A snippet belongs only where it encodes a decision more precisely
  than prose can: a schema, a state machine, a type shape.
- A section with no source keeps its heading and gets a marker in place of its body:
  `> **Not yet discussed:** <what is missing, and what in the design depends on it>`

---

# <The thing being built or changed>

**Status:** In review · **Author:** <`git config user.name`> · **Date:** <YYYY-MM-DD> · **Reviewers:** <names> · **Decide by:** <YYYY-MM-DD>

## 1. Summary

<Two paragraphs. First: the problem, and who has it. Second: the proposed answer in plain words.
A reader who stops here knows what is being proposed.>

## 2. Decisions needed

<One row per Proposed and Open decision, most consequential first. When there are none, replace
the sentence and the table with: "None. Every decision in this doc is settled.">

A Proposed decision is the author's choice and needs your sign-off. An Open one is unresolved.

| Decision | Status | What is needed | From |
| --- | --- | --- | --- |
| [D3. <title>](#d3) | Proposed | <sign-off, or the specific input> | <the person named for this decision; else "Reviewers"> |

<Then one line per `Not yet discussed` marker, linking its section: what is missing.>

## 3. Context

<What exists today and why it is a problem: the current behaviour, who is affected, how often,
and the constraints any solution has to respect. Facts only; the proposal starts in section 5.>

## 4. Goals and non-goals

**Goals**

- <an outcome this design must achieve, stated so someone can tell whether it was met>

**Non-goals**

- <something that could reasonably be a goal and is deliberately excluded, with the reason. The
  spec takes its "out of scope" from this list.>

## 5. Proposed design

<Diagrams first, each under a bold caption that says what it shows, with every arrow labelled
with what flows along it and pointing one way:

- always: a **system context** diagram, the system, the people who use it and the systems it
  talks to
- when the design spans more than one deployable or module: a **container** diagram
- only for a flow that prose cannot make clear: a **sequence** diagram
- when the design changes an existing structure: a **before** and an **after** of that structure>

**Figure 1. System context: <what the figure shows>**

```mermaid
flowchart LR
  actor([<Actor>]) -->|<what they do>| system[<The system>]
  system -->|<what it sends>| external[(<External system>)]
```

<Then the walkthrough. Start with the shape of the design in one paragraph. Follow one real use
through it from start to finish. Where a decision shaped a part, cite it by id: "(D3)". Describe
the design as it stands if every Proposed decision is accepted, and say where an Open decision
would change it.>

## 6. Decisions

<One block per decision, in the format and order given in decision-block.md.>

## 7. Who it serves

<One line per actor. The spec derives its user stories from these.>

- **<Actor>** needs <capability>, so that <benefit>.

## 8. Testing approach

<What behaviour will be tested and at which seam (the highest one that exercises the design),
and the existing tests in the codebase that serve as prior art.>

## 9. Risks and unknowns

<Risks the human named, then the unknowns you noticed yourself, each written as the question it
leaves open. When there are neither: "None raised.">

- **<Risk or unknown>**: <what could go wrong or is not known, and what would settle or limit it>

## 10. Smaller decisions

<Easy-to-reverse choices with no alternative weighed, one row each.>

| # | Decision | Why |
| --- | --- | --- |
| S1 | <what was chosen> | <one line> |

## 11. References

- <spike reports, ADRs, prior docs and the context files this doc was written from, each linked>
