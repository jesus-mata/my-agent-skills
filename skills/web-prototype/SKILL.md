---
name: web-prototype
disable-model-invocation: true
description: Designs a client website in pen.dev and builds it as a navigable Astro + Tailwind prototype deployed to a Cloudflare Worker, which then becomes the foundation for real development. Use when the user wants a web design prototype, mockup or landing page to show a client, or wants to apply client feedback to an existing prototype.
---

# Web prototype

A **prototype** here is two things at once: the design the client reviews, and the codebase the
real site grows from. So it is built like production (current stack, typed content, real
components) and marked like a prototype (`noindex`, version badge, placeholders flagged for
replacement). The client reviews the **deployed, navigable site**, never static frames alone.

Three files decide who is right about what:

- **`docs/BRIEF.md`**: the source of truth for *what* the site is.
- **`design/<slug>.pen`**: the source of truth for *how it looks* (layout, tokens, components).
- **`src/content/`**: the source of truth for *copy and data*.

A visual change always lands in the `.pen` file first and is then carried into code. Code that
drifts from the design makes the design file worthless.

## Delegation

The main session keeps the pen.dev design, the gates, every decision, the shared contracts and
integration. When the agent has subagents, it hands out two kinds of work and keeps only the
summaries, so file dumps stay out of its context. Without subagents, do the same work inline.

### Exploration (Sonnet)

Use `model: "sonnet"` for:

- reading the sources and an existing site into `## Sources` facts
- looking up current setup commands and APIs in the docs
- mapping an existing prototype's files before an Iterate round

They read and report only: no edits, no `.pen` changes, no questions to the user. Brief each one
with the paths or URLs to read, the question to answer, and the shape of the summary to send back
(facts with their source, usable copy, open questions). Run independent ones in parallel.

### Parallel implementation (Opus)

Fan out with `model: "opus"` when there are **3 or more independent units of real size** that
write disjoint files: blocks (`src/components/blocks/<Block>.astro`), page content entries
(`src/content/pages/<page>.json`), or Iterate items touching separate files. Run at most 4 at a
time. Fewer units → do them inline in order. The scaffold, the pen.dev design, Verify and deploy
never fan out.

1. **Contracts first.** Before fanning out, write and commit what the units share: the `@theme`
   tokens, the Zod schema in `content.config.ts` with every `blockType`, `BlockRenderer`,
   `Button`, `Header`/`Footer`, the layout, and a stub for every file you hand out, so the project
   type-checks while the subagents work. Shared files are read-only for subagents.
2. **Design input.** Export each handed-out component as PNG and as `html-tailwind` to
   `design/exports/<version>/blocks/`. Subagents never call pen.dev.
3. **Brief** each subagent with: the project folder; the absolute paths to
   [references/pen-workflow.md#design-to-code](references/pen-workflow.md#design-to-code) and
   [references/blocks.md](references/blocks.md); its export paths, content entry and generated
   images; the files it owns; and the done-criterion (the unit renders from its props or entry,
   using tokens only). pen.dev's own guides stay with the main session; subagents follow this
   skill's design-to-code rules minus their `read_skill` line. Same tree, own files only: no
   commits, no `build`/`dev`/`preview`, no package installs, no edits to shared files, no questions
   to the user. Integration is the verification, so subagents report their work as unchecked.
4. **Report back**: files created, differences from the design and why, placeholder copy added,
   what it needs from shared files or new packages, anything left undone.
5. **Integrate.** Apply the reported shared-file and package needs, run `vp run check` and look
   at each unit's screenshot against its export, fix, log the differences in `DECISIONS.md`, and
   commit.

## Mode

- `docs/BRIEF.md` and `design/*.pen` exist in the current directory → **Iterate**: follow
  [references/iterate.md](references/iterate.md) and skip the checklist below.
- Otherwise → **New prototype**: copy the checklist and tick it off.

```
Web prototype progress:
- [ ] 0. Preflight: pen.dev reachable and logged in
- [ ] 1. Brief                       — GATE: user confirms BRIEF.md
- [ ] 2. Style directions            — GATE: a direction is chosen
- [ ] 3. Design in pen.dev
- [ ] 4. Scaffold the project
- [ ] 5. Build from the design
- [ ] 6. Verify
- [ ] 7. Deploy v1                   — GATE: account, Worker name, access
- [ ] 8. Hand off
```

Run straight through between gates. At a **gate**, stop, show what you have, and wait for the
user's answer. Commit at the end of every step from 4 on.

## 0. Preflight

Find a pen.dev channel in the order given in
[references/pen-workflow.md#access](references/pen-workflow.md#access). If none works, stop and
tell the user exactly what to install or log in to. There is no code-first fallback. Done when you
know which channel the whole run will use; name it to the user in your first message.

## 1. Brief

Fill [references/brief-template.md](references/brief-template.md) from what the user gave you. Read
every source they pass (URLs, PDFs, docs, an existing site) and extract facts, copy and claims
into `## Sources`, each attributed. Ask for every **required** field still empty in one
numbered round, each with your recommended answer; ask for sources and an existing site
whenever none were given, since they feed the copy. Recommend a style, palette and sitemap (from
the blocks in [references/blocks.md](references/blocks.md)) when the user has none. Check every
palette, given or recommended, for WCAG AA contrast and propose the nearest passing shades for
any failing pair, rather than altering it silently.

With a thin request, the first message is just the questions round. **Gate:** once the answers are
in, show the full brief and wait. Done when every required field is filled and the user
confirms it. Then create the project folder `<slug>/` with `docs/BRIEF.md`, `docs/DECISIONS.md`
and an empty `design/`; everything from here on is written inside it.

## 2. Style directions

Design 2–3 distinct directions in pen.dev as described in
[references/pen-workflow.md#directions](references/pen-workflow.md#directions): each one a hero with
the brief's real copy plus a mini style guide, starting from the closest `get_style` archetype and
bent to the brief's palette and tone. Export them as PNGs and present them with one paragraph each
(the mood, who it suits, the risk). **Gate:** done when the user names a direction.

## 3. Design in pen.dev

Follow [references/pen-workflow.md#design](references/pen-workflow.md#design): tokens, one component
per block, then every page at desktop plus the mobile frames it lists. Use the shared vocabulary in
[references/blocks.md](references/blocks.md) so a block has one name in pen.dev, Astro and the
future CMS. Done when every page in the brief's sitemap has a finished desktop frame and no frame
reports layout problems.

## 4. Scaffold the project

Follow [references/scaffold.md](references/scaffold.md) to scaffold into the project folder. Look
up current setup commands in the docs before running them; versions move fast. Add the remaining
docs files, `git init`, and commit. Done when `astro dev` serves the base layout styled with the
design's tokens. Steps 4 and 5 may run as one stretch; commit at least once in between.

## 5. Build from the design

Translate the design into code with pen.dev's own `code` and `tailwind` guides (`read_skill`),
using the rules in [references/pen-workflow.md#design-to-code](references/pen-workflow.md#design-to-code).
Build components block by block, then compose pages from content entries. Copy comes from
`## Sources` first; write realistic copy in the brief's language where none exists and mark it
`placeholder: true`. Forms, maps and other backend features get a working UI and a stub, each
logged in `docs/TODO-BACKEND.md`. With 3 or more blocks or pages to build, fan them out per
[Parallel implementation](#parallel-implementation-opus). Done when every page renders from
content, every nav link resolves, and the hub page lists everything.

## 6. Verify

Run the checks in [references/verify-deploy.md#verify](references/verify-deploy.md#verify). A fix that
changes the look (contrast, spacing, an image) goes into the `.pen` file first, like any visual
change. Done when the build is green, there are no broken links, and each page passed the design
comparison or has its leftover gaps logged in `docs/DECISIONS.md`.

## 7. Deploy v1

Follow [references/verify-deploy.md#deploy](references/verify-deploy.md#deploy). **Gate:** before the
first deploy, confirm the Cloudflare account, the Worker name `<slug>-prototype`, the URL
(`workers.dev` or a custom domain) and who can open it (public with `noindex`, or Cloudflare
Access). Offer to create a private GitHub repo and run `gh repo create` only on a yes. Done
when the URL loads, the hub on it lists `v1`, and the commit holding the `v1` changelog entry is
tagged `v1`.

## 8. Hand off

Give the user:

- the prototype URL and the hub URL
- what is placeholder or stubbed (pointing at the hub, not repeating it)
- how to run a feedback round: paste the client's feedback in a new session in this folder
