# my-agent-skills

My personal agent skills, plus a small installer that links them into every coding agent on a
machine — Claude Code, Codex, Cursor, Gemini CLI, opencode, and anything else that reads a
`skills/` directory.

Skills are **linked, not copied**. One clone is the source of truth: edit a skill here and every
agent on that machine sees the change immediately. Updating is `git pull`, plus `bin/agent-skills update` to link any new skill.

## Prerequisites

Some skills here build on [Matt Pocock's skills](https://github.com/mattpocock/skills) — install
them first, or those references dangle:

| Skill | Uses |
| --- | --- |
| `create-spec` | `/setup-matt-pocock-skills` (`/mattpocock-skills:setup-matt-pocock-skills`), `/grilling` (`/mattpocock-skills:grilling`), `/domain-modeling` (`/mattpocock-skills:domain-modeling`) |
| `cut-tickets` | `/setup-matt-pocock-skills` (`/mattpocock-skills:setup-matt-pocock-skills`) |
| `develop-ticket` | `/tdd` (`/mattpocock-skills:tdd`) |
| `refine-ticket` | `/setup-matt-pocock-skills` (`/mattpocock-skills:setup-matt-pocock-skills`), `/grill-with-docs` (`/mattpocock-skills:grill-with-docs`), `/grilling` (`/mattpocock-skills:grilling`), `/domain-modeling` (`/mattpocock-skills:domain-modeling`) |
| `spike` | `/research` (`/mattpocock-skills:research`), `/prototype` (`/mattpocock-skills:prototype`), `/grilling` (`/mattpocock-skills:grilling`) |
| `to-design-doc` | `/grilling` (`/mattpocock-skills:grilling`), `/domain-modeling` (`/mattpocock-skills:domain-modeling`) |

`do-code-review` needs only `git` and a shell, plus an authenticated `gh` or `glab` for PR/MR targets and issue specs. It depends on no other skill and runs on any agent, with subagents where the harness has them.

In Claude Code:

```
/plugin install mattpocock-skills@claude-plugins-official
```

`hc-implement-ticket` and `hc-implement-spec` need `hc` (herdr-core), `jq` and an authenticated
`gh` or `glab`, plus the hc templates in [`templates/`](templates), which the installer links for
you (see [hc templates](#hc-templates)). Herdr is optional; with it, every terminal gets its own
named tab.

`merge-pr` needs `git` and an authenticated `gh`, and works on GitHub only. It removes herdr
worktrees through `herdr` (which also needs `python3`) and plain git worktrees with `git`, so herdr
is optional. It delegates conflict resolution to a Sonnet subagent, which needs Claude Code.

`web-prototype` needs pen.dev: the Pencil MCP (the pen.dev app with its MCP enabled) or the `pen`
CLI (`npm i -g @pen.dev/cli`, then `pen login`). It also needs Node, `pnpm`, and `wrangler` logged in
to your Cloudflare account. `gh` is optional, for creating the project's repo.
`/frontend-design` (`frontend-design:frontend-design`) is optional for stronger style directions.

`ping-me` needs `curl`, `jq` and a ntfy topic. Follow [its README](skills/ping-me/README.md) to set
it up on a new machine, along with its optional attention hooks for Claude Code.

## Install

```sh
curl -fsSL https://raw.githubusercontent.com/jesus-mata/my-agent-skills/main/bootstrap.sh | sh
```

Clones to `~/.agent-skills` and links every skill into every agent it finds. Run it again any
time — an existing clone is pulled, never replaced.

Already have a clone? Use it directly:

```sh
git clone https://github.com/jesus-mata/my-agent-skills.git
cd my-agent-skills
bin/agent-skills install
```

The installer links from whichever clone it lives in, so there is never a second copy drifting
behind the one you edit.

## Skills

<!-- skills:start -->

| Skill | What it does |
| --- | --- |
| [`create-spec`](skills/create-spec/SKILL.md) | Turns an Accepted design doc, a wayfinder map or the decisions in the current conversation into a spec with traceable Given/When/Then acceptance criteria, and publishes it to the issue tracker under the `spec` label, ready for /cut-tickets. |
| [`cut-tickets`](skills/cut-tickets/SKILL.md) | Cuts a spec made by /create-spec into self-contained, verifiable tickets for unattended agents, each owning its spec criteria and pointing at the parent spec, and publishes them to the issue tracker as sub-issues with their blocking edges. |
| [`develop-ticket`](skills/develop-ticket/SKILL.md) | Develops a ticket or issue on the current branch: reads it, codes it test-first, validates and commits. Use when a ticket's code must be written on an assigned branch, by hand or from an orchestrator. For the full pipeline to an MR, use /implement-ticket. |
| [`do-code-review`](skills/do-code-review/SKILL.md) | Reviews a diff, a branch against another branch, or a PR/MR for bugs and logic errors judged against the change's intent (its ticket or spec). Finders read the change in parallel, each finding is verified against the code, and the report ranks them by severity and ends in PASS, FAIL or BLOCKED. Use to review code changes or to check them against a ticket, by hand or from another skill. |
| [`e2e`](skills/e2e/SKILL.md) | Bring up the local stack and end-to-end test a change — web app, HTTP API, CLI, or desktop app — driven by the project's root E2E.md. Use it when you need to verify that something actually works, not just that it compiles or that the unit tests pass. |
| [`hc-implement-spec`](skills/hc-implement-spec/SKILL.md) | Implements every ticket of a spec made by /create-spec and /cut-tickets with an hc orchestrator: each ticket is developed and reviewed in its own terminal in dependency order, merged into an integration branch, then the whole spec is reviewed, E2E-tested and opened as one PR. Terminals show up named in herdr-app. |
| [`hc-implement-ticket`](skills/hc-implement-ticket/SKILL.md) | Takes a ticket from code to MR with an hc orchestrator: develop, review and E2E each run in their own terminal, which stay open for follow-ups. |
| [`implement-ticket`](skills/implement-ticket/SKILL.md) | Takes a ticket from code to MR: develops it, E2E-tests it, runs spec and code review, fixes what they find, then opens an MR against the default branch. |
| [`merge-pr`](skills/merge-pr/SKILL.md) | Squash-merges a GitHub pull request once its checks pass, resolving only trivial conflicts (with a Sonnet subagent) and escalating anything that touches logic or scope, then deletes the remote branch, updates the main checkout and removes the PR's local branch and worktree — herdr or plain git. Use when the user types /merge-pr with a PR number, URL or branch, or none for the current branch's PR. |
| [`ping-me`](skills/ping-me/SKILL.md) | Sends the user a ntfy push once their request is finished. Use when the user tells you to "ping me", alone or as part of a task (e.g. "fix the test and ping me"). Not for "ping me" inside quoted text, code or logs, or in questions about this skill. |
| [`refine-ticket`](skills/refine-ticket/SKILL.md) | Refines one existing ticket in place until an unattended agent can build it. It checks the ticket's claims against the code, settles its open decisions with the human, rewrites the body in the /cut-tickets format and labels it, or sends the ticket to be closed, turned into a spec or grilled when it cannot be refined. |
| [`rex-implement-ticket`](skills/rex-implement-ticket/SKILL.md) | Launches a GitHub issue to a PR in a fresh worktree, from an Opus agent in its own Rex tab that develops, reviews, fixes, opens the PR and pings you. |
| [`run-tests`](skills/run-tests/SKILL.md) | Runs the project's existing test suites on the current branch or worktree and reports a verdict per tier. Use to run the tests or check for regressions, by hand or from another skill. Not for writing tests or proving acceptance criteria (use /e2e). |
| [`spike`](skills/spike/SKILL.md) | Runs a time-boxed spike on one technical unknown. It gathers evidence through research, prototypes or a feasibility PoC on a throwaway branch, and writes a report of options and recommendations for /grilling to decide on. Use when a decision is blocked on a question like "can X do Y here", "which architecture or API contract fits", or "is this feasible", or when the user asks for a spike, investigation or proof of concept before committing to a direction. |
| [`to-design-doc`](skills/to-design-doc/SKILL.md) | Turns the grilling in the current conversation into a design doc for a new system, an architecture change or a small direct build, iterates on it with you until it is Accepted, and folds what shipped into ARCHITECTURE.md. |
| [`web-prototype`](skills/web-prototype/SKILL.md) | Designs a client website in pen.dev and builds it as a navigable Astro + Tailwind prototype deployed to a Cloudflare Worker, which then becomes the foundation for real development. Use when the user wants a web design prototype, mockup or landing page to show a client, or wants to apply client feedback to an existing prototype. |

<!-- skills:end -->

## Commands

```
bin/agent-skills install [skill...]    Link skills into every detected agent, prune links to skills and templates that are gone
bin/agent-skills update                git pull, then install
bin/agent-skills status                What is linked, missing, shadowed or dangling
bin/agent-skills uninstall [skill...]  Remove links pointing into this clone — nothing else
bin/agent-skills adopt <skill>         Move a skill out of an agent into this clone, link it back
bin/agent-skills validate [skill...]   Check frontmatter and references
bin/agent-skills readme                Regenerate the skill table above
```

Flags: `--target claude,codex` (or an absolute path to any other agent's skills directory),
`--all`, `--force`, `--dry-run`.

## Agents

Linked only where the agent is already installed — the tool never creates an agent's home
directory, only its `skills/` folder.

| Agent | Directory |
| --- | --- |
| Claude Code | `~/.claude/skills` |
| Codex | `~/.codex/skills` |
| Cursor | `~/.cursor/skills` |
| Gemini CLI | `~/.gemini/skills` |
| opencode | `~/.config/opencode/skills` |
| anything else | `--target /path/to/skills` |

Agents that read only an `AGENTS.md` (aider, goose) are out of scope: a flat file has no
progressive disclosure, so "installing" a skill there means pasting its whole body into every
prompt.

macOS and Linux. POSIX `sh`, no runtime dependencies beyond `git`.

## hc templates

If herdr-core is installed (`~/.config/herdr-core` exists), `install` and `update` also link
`templates/lib` and every `templates/*.md` into `~/.config/herdr-core/templates`, so a template
added upstream is ready after `update`. `status` reports each one as linked, missing or foreign,
and says when to run `update`. Without herdr-core nothing is created. A real file or a link that
points elsewhere is left alone and reported, even with `--force`: unlike skills, an hc template
entry is never replaced. A hand-made link to this clone's template already counts as linked.
herdr-core has one templates folder, so `--target` does not narrow linking or pruning it; an
`uninstall` that names skills or targets keeps the template links.

## How it behaves when things collide

- A **real directory** where a link belongs (an older copy of the same skill) is left alone and
  reported. `--force` moves it to `~/.agent-skills-backups/<timestamp>/` and then links.
- A link pointing **somewhere other than this clone** belongs to another tool; same rule.
- `uninstall` removes only links that resolve into this clone. Nothing else is ever deleted.
- There is no lockfile. A symlink already records where it came from, so `status` reads the
  filesystem and cannot disagree with it.

## Writing a skill

A skill is a directory under `skills/` containing `SKILL.md` with YAML frontmatter:

```md
---
name: my-skill
description: What it does, and when an agent should reach for it.
---

# my-skill
...
```

`bin/agent-skills validate` checks the frontmatter, that relative file references resolve, and
that `/other-skill` references name a skill that actually ships in this repo — a reference to a
skill you have locally but haven't published here will dangle on every other machine.

## License

MIT — see [LICENSE](LICENSE).
