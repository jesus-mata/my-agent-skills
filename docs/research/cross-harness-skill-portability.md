# Cross-harness skill portability

Research notes for the `do-code-review` skill. It must run the same review process under Claude
Code and under every other coding-agent harness this repo links skills into, without leaning on
Claude Code's built-in `/code-review`. The process fans out several finder agents in parallel, then
verifies, deduplicates and ranks the findings. The question here: what can one `SKILL.md` assume
about the harness, and what must degrade gracefully?

Researched 2026-11-26 by a research subagent reading the sources linked below. The claims are
its findings; I have not re-read each source myself. Only primary sources were used: the spec
site, each vendor's docs, each harness's source repository and issue tracker.

- **[unverified]** marks a claim not confirmed at a primary source (usually: the docs are silent).
- **[inferred]** marks a conclusion drawn from source code or from two documented facts, not stated outright.
- **[second-hand]** marks a claim about harness A found in project B's repository.
- **Rec:** marks a choice made for the skill, as opposed to evidence.
- Versions and doc dates are in the comparison table. These products ship weekly; re-check before relying on a cell.
- This note builds on [verifying-review-findings.md](verifying-review-findings.md), which covers the verify step. Its points are referenced, not repeated.

---

## Summary

1. **The spec standardises the folder and six frontmatter fields, and nothing about execution.** Arguments, slash invocation, subagents, tool names, where skills are installed and how the skill's own directory is exposed are all left to the harness (§1).
2. **Every harness surveyed loads `SKILL.md` skills, but there is no single directory all of them read.** `~/.agents/skills` is the closest: Codex, Gemini CLI, opencode, Cursor, Copilot, Amp, Goose, Pi, Droid, Devin and Zed read it. Claude Code and Kiro document only their own directories (§2).
3. **Twelve of thirteen harnesses have a subagent tool, each under a different name and with different defaults.** Pi's core has none. Goose turns subagents off outside its autonomous mode. Codex spawns one only when "the user or applicable AGENTS.md/skill instructions explicitly ask" (§4).
4. **"Spawn N parallel reviewers" can be written once in neutral prose.** The published cross-harness skills do exactly that: name the action ("dispatch a subagent"), say "in the same response", demand a fresh context, and give an explicit inline fallback that forbids inventing a tool call (§4, §5).
5. **Do not rely on nesting, on choosing a subagent's model, or on custom agent files.** Gemini CLI, Goose, Droid and Devin (by default) forbid nested subagents; each harness has its own agent-definition format and directory; several ignore or refuse a model override (§2, §4).
6. **Local read-only `git` is the one safe way to get the diff.** Anything that needs the network (`gh`, `glab`, `git fetch`) or writes `.git` (`git fetch`, `git worktree add`) is blocked or prompts under the Codex default sandbox and under the opt-in sandboxes of other harnesses (§6).
7. **A bundled script must be called by absolute path through its interpreter.** The spec says "relative paths from the skill root", but shells start in the project directory, and only Claude Code has a `${CLAUDE_SKILL_DIR}` variable (§7).

---

## 1. What the Agent Skills spec standardises

Sources: [Specification](https://agentskills.io/specification), [How to add skills support to your agent](https://agentskills.io/client-implementation/adding-skills-support), [Using scripts in skills](https://agentskills.io/skill-creation/using-scripts), [Best practices](https://agentskills.io/skill-creation/best-practices), and the reference validator [`skills-ref`](https://github.com/agentskills/agentskills/blob/main/skills-ref/src/skills_ref/validator.py). The site carries no version number; fetched 2026-11-26.

**Standardised**

| Item | Rule |
| --- | --- |
| Layout | "A skill is a directory containing, at minimum, a `SKILL.md` file". `scripts/`, `references/` and `assets/` are optional "recommendations for organizing". |
| `name` (required) | 1–64 characters, `a-z`, `0-9` and hyphens, no leading, trailing or consecutive hyphens, and it "Must match the parent directory name". |
| `description` (required) | 1–1024 characters. "Should describe both what the skill does and when to use it". |
| `license` (optional) | A licence name or a bundled licence file. |
| `compatibility` (optional) | Up to 500 characters. "Can indicate intended product, required system packages, network access needs, etc." |
| `metadata` (optional) | "A map from string keys to string values" for properties "not defined by the Agent Skills spec". |
| `allowed-tools` (optional) | "A space-separated string of tools that are pre-approved to run". "Experimental. Support for this field may vary between agent implementations". |
| Body | "There are no format restrictions." |
| Progressive disclosure | Metadata (~100 tokens) at startup; the full body ("< 5000 tokens recommended") on activation; other files "only when required". "Keep your main `SKILL.md` under 500 lines." |
| File references | "use relative paths from the skill root". "Keep file references one level deep from `SKILL.md`." |

`skills-ref validate` rejects any other frontmatter key: "Unexpected fields in frontmatter: … Only [...] are allowed." So a `SKILL.md` that carries Claude Code fields is not spec-valid, even though most harnesses load it.

**Explicitly not standardised**

- **Where skills live.** "the Agent Skills specification does not mandate where skill directories live (it only defines what goes inside them)". The client guide only *suggests* scanning `<project>/.agents/skills/` and `~/.agents/skills/`, which "have emerged as a widely-adopted convention for cross-client skill sharing".
- **Invocation and arguments.** The spec has no argument syntax. The client guide says users "should also be able to activate skills directly" through "a **slash command or mention syntax** (`/skill-name` or `$skill-name`)", and adds: "The specific syntax is up to you".
- **Subagents.** The spec does not mention them. The client guide has one optional section: running a skill "in a **separate subagent session**" is "an advanced pattern only supported by some clients". Nothing covers a skill that *spawns* subagents.
- **Tool names.** `allowed-tools` takes whatever names the harness uses (`Bash(git:*) Read` in the spec's example).
- **What the model receives.** Full file or "Body only (frontmatter stripped)": "Both approaches work in practice." So the model may or may not see `compatibility`.
- **Strictness.** The guide tells clients to be lenient: "Name doesn't match the parent directory name → warn, load anyway". Only a missing description or unparseable YAML should skip the skill.
- **`disable-model-invocation`.** Not a spec field, but the guide names it as a common filter ("e.g., via a `disable-model-invocation` flag").

---

## 2. Per-harness comparison

One row per harness. "★" in the directories column means the harness reads the shared `.agents/skills` (project) and `~/.agents/skills` (user) convention. Evidence and quotes follow the table.

| Harness (version or doc date) | Skill directories: project; user | Trigger, and how arguments arrive | Subagent mechanism | Parallel; context | Model, tools, nesting | Custom agent files |
| --- | --- | --- | --- | --- | --- | --- |
| **Claude Code** (docs 2026-11-26; local v2.1.332) | `.claude/skills` (also nested and `--add-dir`); `~/.claude/skills`. No ★ | Model by description, or `/name`. `$ARGUMENTS`, `$N`, `$name` are substituted; with no placeholder the text is appended as `ARGUMENTS: <value>` | `Agent` tool (named `Task` before v2.1.63) | Yes, 20 concurrent by default; fresh context unless it is a fork | Model alias per call; tools per agent definition; nests "up to three layers" | `.claude/agents/*.md`, `~/.claude/agents/` |
| **Codex CLI** (docs 2026-11-26; `rust-v0.172.0`, 2026-11-24) | ★ `.agents/skills` from cwd up to the repo root; `~/.agents/skills`, `/etc/codex/skills`. `$CODEX_HOME/skills` still read but deprecated | Model by description, `$name` mention or `/skills`. No placeholder substitution documented **[unverified]** | `spawn_agent` (multi-agent tools, on by default). Used only on an explicit request | Yes; a spawn can fork the parent's history unless told otherwise | Model and effort per spawn or per agent file; sandbox always inherited; nesting depth is a V1 setting "Ignored by V2" **[unverified for V2]** | `.codex/agents/*.toml`, `~/.codex/agents/` |
| **Gemini CLI** (v0.71.1, 2026-11-24) | ★ `.gemini/skills` or `.agents/skills`; `~/.gemini/skills` or `~/.agents/skills` | Model calls `activate_skill`, then the user must approve. No user command or arguments documented **[unverified]** | Each subagent is "a tool of the same name"; built-in `generalist` | Parallel not stated in Google's docs **[second-hand: yes]**; separate context | `model` and `tools` per agent file; "subagents **cannot** call other subagents" | `.gemini/agents/*.md`, `~/.gemini/agents/` |
| **opencode** (v2.4.2, 2026-11-26) | ★ `.opencode/skills`, `.claude/skills`, `.agents/skills`; `~/.config/opencode/skills`, `~/.claude/skills`, `~/.agents/skills` | Model calls the `skill` tool by ID; user types `@skill-id`. No arguments for skills (commands have `$ARGUMENTS`) | `subagent` tool (v1: `Task` tool) | Yes, "always run in the background"; "fresh context" | `model` and permissions per agent; built-in `general` "cannot launch more subagents" | `.opencode/agents/*.md`, `~/.config/opencode/agents/` |
| **Cursor**, IDE and CLI (docs 2026-11-26) | ★ `.agents/skills`, `.cursor/skills`, plus `.claude/skills`, `.codex/skills`; the same four under `~` | Model by description, or `/skill-name`, which "attaches to one message". No placeholder substitution documented **[unverified]** | `Task` tool | Yes, "multiple Task tool calls in a single message"; "clean context" | `model` and `readonly` per agent file; one level of nesting since 2.5 | `.cursor/agents/`, `.claude/agents/`; `~/.cursor/agents/` (not read by the CLI) |
| **GitHub Copilot CLI** and cloud agent (docs 2026-11-26) | ★ `.github/skills`, `.claude/skills`, `.agents/skills`; `~/.copilot/skills`, `~/.agents/skills` | Model by description, or `/skill-name` inside the prompt; the rest of the prompt is the argument | Native `task` tool; `/fleet`; custom agents run as subagents | Yes; "its own context window" | `model` and `tools` per agent file; nesting **[unverified]** | `.github/agents/*.agent.md`, `~/.copilot/agents/` |
| **VS Code** agent mode (vscode-docs `main`, 2026-11-26) | Per harness. Local sessions: ★ `.github/skills`, `.claude/skills`, `.agents/skills` and the `~` equivalents | Model, or `/skill` plus free text. Supports `argument-hint`, `user-invocable`, `disable-model-invocation`, `context: fork` | Harness-native; the deprecated Local harness uses `runSubagent` | "Delegate independent work in parallel"; own context | Model per call or agent file in Local | `.github/agents/*.agent.md` |
| **Amp** (docs dated 2026-10-21 and 2026-11-12) | ★ `.agents/skills`, `.claude/skills`; `~/.config/agents/skills`, `~/.agents/skills`, `~/.config/amp/skills`, `~/.claude/skills` | Model by description, or ask by name. No argument syntax documented | `Task` tool | Yes; own context window, starts from "the instructions and context the main agent gives them" | Same model as the thread; no per-task choice; nesting **[unverified]** | Only through plugins |
| **Goose** (v1.61.1, 2026-11-26) | ★ `.agents/skills`; `~/.agents/skills`. Also `.goose/skills`, `.claude/skills`, `~/.claude/skills` | Model by description, by name in prose, or `/skills <name>...` | `delegate` tool (the `summon` extension). Off in manual and smart approval modes | Yes, 5 concurrent, 5-minute timeout by default; separate instance | `GOOSE_SUBAGENT_MODEL` or a recipe; extensions inherited; "Cannot create additional subagents" | Recipes (`*.yaml`) |
| **Pi** (v1.6.1, 2026-11-25) | ★ `.agents/skills`; `~/.agents/skills`, plus Pi's own user and project directories | Model reads `SKILL.md`, or `/skill:name args`; arguments are "appended to the loaded instructions as a user request" | **None in core** | — | — | — |
| **Factory Droid** (docs 2026-11-26) | ★ `.factory/skills`, `.agents/skills`, `.agent/skills`; `~/.factory/skills`, `~/.agents/skills` | Model by description, or `/skill-name`. No argument syntax documented **[unverified]** | `Task` tool with `subagent_type` | Yes, "in the same assistant message"; background by default; "fresh context window" | `model`, `reasoningEffort`, `tools` per droid; "a subagent cannot spawn its own subagents" | `.factory/droids/*.md`, `~/.factory/droids/` |
| **Devin CLI / Devin Local** (was Windsurf Cascade; docs 2026-11-26) | ★ `.devin/skills`, `.agents/skills`, `.windsurf/skills`, and imports from `.claude/`, `.github/`, `.codex/`, `.kiro/`; `~/.config/devin/skills`, `~/.agents/skills` | Model by description, or `/skill-name`; `argument-hint` and `triggers` fields | `run_subagent` with a profile | Yes (background); "does not inherit the parent's conversation history" | Model per profile only, "takes a *profile*, not a model"; nesting off unless a profile sets `max-nesting` | `.devin/agents/<name>.md` |
| **Zed Agent** (docs 2026-11-26) | ★ `.agents/skills`; `~/.agents/skills` | Model calls the `skill` tool (permission prompt), or `/name`, or `@skill`. Arguments **[unverified]** | `spawn_agent` | "parallel investigations"; "its own context window" | Model through settings; "same tools as the parent agent"; nesting **[unverified]** | None (agent profiles are settings) |
| **Kiro** IDE and CLI (docs 2026-11-26) | `.kiro/skills`; `~/.kiro/skills`. No ★ documented | Model by description, or `/skill-name`. `$ARGUMENTS` substitution "is currently CLI-only"; otherwise trailing text "is still passed along as extra context" | `subagent` tool | Yes; "own isolated context" | Per custom agent; an orchestrator agent must list `subagent` in `tools`; nesting **[unverified]** | `.kiro/agents/` |

### Evidence per harness

**Claude Code** ([skills](https://code.claude.com/docs/en/skills), [subagents](https://code.claude.com/docs/en/sub-agents))
- "Claude Code extends the standard with additional features like invocation control, subagent execution, and dynamic context injection."
- The locations table lists only `.claude/skills` paths, plugins and claude.ai sync. `.agents/skills` does not appear on the page.
- "a `<skill-name>` entry in the enterprise, personal, or project location can be a symlink to a directory elsewhere on disk. Claude Code reads `SKILL.md` from the target and loads the skill once even if several locations point at the same target."
- "`$ARGUMENTS` | All arguments passed when invoking the skill. When no placeholder receives an argument, Claude Code appends them as `ARGUMENTS: <value>`."
- "In version 2.1.63, the Task tool was renamed to Agent. Existing `Task(...)` references in settings and agent definitions still work as aliases."
- "By default, a subagent can spawn subagents of its own, up to three layers below the main conversation." "By default, when 20 subagents are running in a session, spawning another with the Agent tool fails".
- "On an Agent tool call, the parameter takes a model alias, not a full model ID or `inherit`."

**Codex** ([build skills](https://learn.chatgpt.com/docs/build-skills), [subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents), source at [openai/codex](https://github.com/openai/codex)). The old `developers.openai.com/codex/...` pages now serve this site.
- "Codex scans `.agents/skills` in every directory from your current working directory up to the repository root." User scope is "`$HOME/.agents/skills`".
- [`host_roots.rs`](https://github.com/openai/codex/blob/main/codex-rs/ext/skills/src/host_roots.rs): "Deprecated user skills location (`$CODEX_HOME/skills`), kept for backward compatibility."
- "Codex supports symlinked skill folders and follows the symlink target when scanning these locations."
- "If two skills share the same `name`, Codex doesn't merge them; both can appear in skill selectors."
- "In Codex CLI or the IDE extension, run `/skills` or type `$` to mention a skill."
- "Current Codex releases enable subagent workflows by default." "Current local Codex releases delegate when you ask directly or when applicable `AGENTS.md` or skill instructions request it."
- `spawn_agent` tool description, [`multi_agents_spec.rs`](https://github.com/openai/codex/blob/main/codex-rs/core/src/tools/handlers/multi_agents_spec.rs): "Do not spawn sub-agents unless the user or applicable AGENTS.md/skill instructions explicitly ask for sub-agents, delegation, or parallel agent work."
- Same file, `fork_context` parameter: "True forks the current thread history into the new agent; false or omitted starts with only the initial prompt." The V1 agent-type parameter says: "Omit to inherit the parent agent type with a full-history fork". Superpowers reports that on current presets the default "copies your entire transcript into the child" **[second-hand]** ([codex-tools.md](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/references/codex-tools.md)).
- "Subagents inherit your current sandbox policy." "Custom agent instructions can ask an agent to avoid edits, but they don't create a separate read-only sandbox."
- [`config_toml.rs`](https://github.com/openai/codex/blob/main/codex-rs/config/src/config_toml.rs): "Maximum nesting depth for V1 agent threads. Ignored by V2." At the V1 limit the tool answers "Agent depth limit reached. Solve the task yourself."

**Gemini CLI** ([skills](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/skills.md), [subagents](https://github.com/google-gemini/gemini-cli/blob/main/docs/core/subagents.md))
- "User skills: Located in `~/.gemini/skills/` or the `~/.agents/skills/` alias." "the `.agents/skills/` alias takes precedence over the `.gemini/skills/` directory."
- "When Gemini identifies a task matching a skill's description, it calls the `activate_skill` tool." Then: "You will see a confirmation prompt in the UI detailing the skill's name, purpose, and the directory path it will gain access to."
- "Subagents are exposed to the main agent as a tool of the same name." Built-in `generalist`: "A general, all-purpose subagent that uses the inherited tool access and configurations from the main agent."
- "To prevent infinite loops and excessive token usage, subagents **cannot** call other subagents."
- Defaults per agent file: `max_turns` 30 and `timeout_mins` 10.
- Parallel dispatch is claimed only by Superpowers' [gemini-tools.md](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/references/gemini-tools.md): "Issue multiple `invoke_agent` calls in the same response" **[second-hand]**.

**opencode** ([skills](https://opencode.ai/docs/skills), [agents](https://opencode.ai/docs/agents), [commands](https://opencode.ai/docs/commands)). The site documents v2; v1.19.6 docs are in the repo at tag [`v1.19.6`](https://github.com/anomalyco/opencode/tree/v1.19.6/packages/web/src/content/docs).
- Discovery table: "Global compatibility | `~/.claude/skills`, `~/.agents/skills`" and "Project compatibility | `.claude/skills`, `.agents/skills`".
- "The file path determines the skill ID. The frontmatter `name` is only a display label."
- "To load a skill yourself, mention it in your prompt as `@skill-id`."
- "Subagents run with fresh context in their own child sessions. They always run in the background: the parent receives a report when a child goes idle".
- v1 names the tool differently: hidden agents "can still be invoked by the model via the Task tool".

**Cursor** ([skills](https://cursor.com/docs/skills), [subagents](https://cursor.com/docs/subagents), [CLI](https://cursor.com/docs/cli/using))
- "For compatibility, Cursor also loads skills from Claude and Codex directories: `.claude/skills/`, `.codex/skills/`, `~/.claude/skills/`, and `~/.codex/skills/`."
- "Skills can also be manually invoked by typing `/` in Agent chat and searching for the skill name. A skill invoked this way attaches to one message."
- "Subagents start with a clean context. The parent agent includes relevant information in the prompt since subagents don't have access to prior conversation history."
- "Agent sends multiple Task tool calls in a single message, so subagents run simultaneously."
- "The main agent and its direct subagents can launch subagents, but a subagent launched by another subagent can't launch further ones."
- "The CLI and hosted Cloud Agents don't read subagents from your home folder."

**GitHub Copilot** ([agent skills](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills), [CLI skills](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills), [CLI custom agents](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli), [delegating](https://docs.github.com/en/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/delegating-and-parallelizing-work-with-agents))
- "Project skills, stored in your repository (`.github/skills`, `.claude/skills`, or `.agents/skills`)"; "Personal skills … (`~/.copilot/skills` or `~/.agents/skills`)".
- "To tell Copilot to use a specific skill, include the skill name in your prompt, preceded by a forward slash."
- "When the main agent delegates work to a custom agent, that work is carried out by a subagent with its own context window."
- "Where possible, the orchestrator agent will run the subagents in parallel".
- A custom subagent "does not follow your repository's custom instructions by default".
- [VS Code docs](https://github.com/microsoft/vscode-docs/blob/main/docs/agents/run/subagents.md): Copilot "uses its native `task` tool rather than Local's `runSubagent`." "The selected harness determines the delegation tools, custom-agent format, and model behavior."

**Amp** ([skills](https://ampcode.com/docs/customize/skills), [models and subagents](https://ampcode.com/docs/models-and-subagents))
- "Amp uses the first skill with a given frontmatter `name`." The order starts with `~/.config/agents/skills/`, `~/.agents/skills/`, `~/.config/amp/skills/`, then `.agents/skills/`, `.claude/skills/`, `~/.claude/skills/`.
- "Both subagents run the same model and reasoning effort as the thread that started them."
- "They work in isolation, so they can't communicate with each other … and they start with the instructions and context the main agent gives them rather than the full conversation."

**Goose** ([skills](https://github.com/aaif-goose/goose/blob/main/documentation/docs/guides/context-engineering/using-skills.md), [subagents](https://github.com/aaif-goose/goose/blob/main/documentation/docs/guides/context-engineering/subagents.mdx)). The repository moved from `block/goose` to `aaif-goose/goose`.
- Skill locations: "`~/.agents/skills/` — Global skills" and "`.agents/skills/` — Project-level skills". "goose also discovers skills from `.goose/skills/`, `.claude/skills/`, `~/.claude/skills/`".
- "This happens automatically in autonomous permission mode (the default). Subagents are disabled in manual approval and smart approval modes."
- "If a subagent fails or times out (5-minute default), you will receive no output from that subagent. For parallel execution, if any subagent fails, you get results only from the successful ones."
- "Maximum Concurrent Subagents | 5". "Subagent spawning: Cannot create additional subagents to prevent infinite recursion".

**Pi** ([skills](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md), [README](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/README.md)). The repository moved from `badlogic/pi-mono` to `earendil-works/pi`.
- "Pi ships with powerful defaults but skips features like sub-agents and plan mode."
- "Pi also supports the Agent Skills locations `~/.agents/skills/` and `.agents/skills/`."
- "Arguments after `/skill:name` are appended to the loaded instructions as a user request".
- "Pi neither requires nor warns when the declared name differs from the parent directory."
- A `pi-subagents` package adds a `subagent` tool **[second-hand]** ([pi-tools.md](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/references/pi-tools.md)).

**Factory Droid** ([skills](https://docs.factory.com/harness/skills), [custom droids](https://docs.factory.com/harness/subagents))
- Compatibility locations: "`<repo>/.agents/skills/**/SKILL.md`, `<repo>/.agent/skills/**/SKILL.md`" and the same under `~`.
- "Every invocation runs in a fresh context window through the **Task** tool."
- "a subagent cannot spawn its own subagents (the `Task` tool is not available to it)."
- "To run subagents concurrently, issue their Task calls in the same assistant message."
- "By default, a direct Task call starts a subagent in the background and returns a `task_id` without waiting for its report."

**Devin CLI and Devin Local** ([customizations](https://docs.devin.ai/desktop/devin-local/customizations), [skills](https://docs.devin.ai/cli/extensibility/skills/overview), [creating skills](https://docs.devin.ai/cli/extensibility/skills/creating-skills), [subagents](https://docs.devin.ai/cli/subagents)). `docs.windsurf.com` now redirects here; Cascade's successor is "Devin Local".
- "We support the `.agents` skills standards, so third-party skill installation tools work with Devin CLI."
- "Devin CLI also reads skills that other tools keep in their own directories, such as `.claude/skills/`, `.github/skills/`, `.codex/skills/`, and `.kiro/skills/`."
- "By default, subagents cannot spawn their own subagents — only the root agent can."
- "There is no way to name a model for a subagent in a prompt — the `run_subagent` tool takes a *profile*, not a model."
- Background subagents: "Any tool that has not been pre-approved is automatically denied."

**Zed** ([skills](https://zed.dev/docs/ai/skills), [tools](https://zed.dev/docs/ai/tools))
- "copy the skill's folder into `~/.agents/skills/` for global use, or into your project's `.agents/skills/` folder".
- "Skills with invalid names fail to load and surface an error in the UI."
- "`spawn_agent` … Spawns a subagent with its own context window to perform a delegated task. Useful for running parallel investigations … Each subagent has access to the same tools as the parent agent."
- This covers Zed Agent only. External agents in Zed (Claude, Codex, opencode…) follow their own harness.

**Kiro** ([skills](https://kiro.dev/docs/skills), [sub-agents](https://kiro.dev/docs/custom-agents/subagents))
- Locations: "`.kiro/skills/` | Workspace" and "`~/.kiro/skills/` | Global". Web and mobile load workspace skills only.
- "`$ARGUMENTS` and `$` placeholder substitution into the skill body is currently CLI-only".
- "Sub-agents run in parallel, each working independently."
- "If you're building a custom agent that will spawn sub-agents, include `subagent` in its `tools` array (or use `@builtin`). Without it, the agent can't delegate."

**Others, not studied.** The `skills` CLI lists about 40 more agents and their directories ([vercel-labs/skills `docs/agents.md`](https://github.com/vercel-labs/skills/blob/main/docs/agents.md), v1.9.0), among them Antigravity, Cline, Roo Code, Qwen Code, OpenHands, Junie, Warp and Kimi Code. That table is the installer's claim, not each vendor's.

---

## 3. Frontmatter and body features that are not portable

### Frontmatter

| Field | Honoured by | Elsewhere |
| --- | --- | --- |
| `context: fork`, `agent`, `background` | Claude Code. VS Code honours `context: fork` behind a feature flag ([reference](https://github.com/microsoft/vscode-docs/blob/main/docs/agents/reference/agent-skills-reference.md)) | Ignored. The `skills` CLI's compatibility table lists `context: fork` as Claude Code only ([docs/agents.md](https://github.com/vercel-labs/skills/blob/main/docs/agents.md)). **Devin CLI gives `agent:` its own meaning**: "The `agent` value must match the name of a registered subagent profile", so `agent: Explore` asks Devin for a profile it does not have (outcome **[unverified]**) |
| `model`, `effort` | Claude Code. Devin CLI honours `model` | Ignored. Model names do not carry across vendors anyway |
| `disable-model-invocation` | Claude Code, Cursor, opencode, Pi, Droid, VS Code, Zed | Not documented for Codex (which uses `agents/openai.yaml` instead), Gemini CLI, Copilot CLI, Amp, Goose, Kiro |
| `user-invocable` | Claude Code, Droid, VS Code | Not documented elsewhere |
| `allowed-tools` | Claude Code and Copilot CLI pre-approve; Devin CLI auto-approves | Values are harness tool names (`Bash(git:*) Read` in Claude Code, `shell` in Copilot), so no single value works twice. Droid: "It is metadata for review, packaging, and UI display; it does not add tools or sandbox standard skill invocation." Zed does not read it yet |
| `argument-hint` | Claude Code, VS Code, Devin CLI | Ignored |
| `arguments`, `when_to_use`, `hooks`, `paths`, `shell`, `disallowed-tools` | Claude Code. Cursor also honours `paths` | Ignored |

**What an unknown field does**

- **Claude Code**: "Claude Code ignores a field it doesn't recognize without reporting an error." ([skills](https://code.claude.com/docs/en/skills))
- **claude.ai uploads and the Skills API**: a hard failure. "If you include any field the spec doesn't allow, packaging or upload fails with a hard error instead of ignoring the field". (same page)
- **`skills-ref validate`**: an error (§1).
- **Codex**: the parser reads only `name`, `description` and `metadata.short-description` and does not reject other keys **[inferred]** from [`parser.rs`](https://github.com/openai/codex/blob/main/codex-rs/skills/src/parser.rs). It does fail a skill whose `name` exceeds 64 characters or whose description is empty.
- **Gemini CLI**: the loader returns only `name` and `description` ([`skillLoader.ts`](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/skills/skillLoader.ts)); other keys are dropped **[inferred]**.
- **opencode**: "All frontmatter is optional at runtime." "V2 accepts portability fields such as `license` and `compatibility` but does not interpret them."
- **Pi**: "Most invalid fields produce warnings rather than stopping startup."
- **Zed**: reads `name`, `description` and `disable-model-invocation`. "We plan to include other fields promoted by the Agent Skills specification in the near future."
- **Cursor, Copilot, Amp, Goose, Droid, Devin, Kiro**: the docs do not say **[unverified]**. No doc describes an unknown key as an error.

So extra fields are safe in every local harness checked, and fatal only for claude.ai upload and for spec validation. The risk is not a crash but a silent no-op: a skill that needs `context: fork` or `allowed-tools` to work will run without them everywhere else.

**Codex's side file.** Codex keeps its extensions out of the frontmatter, in `agents/openai.yaml`: "`allow_implicit_invocation` (default: `true`): When `false`, Codex won't implicitly invoke the skill based on user prompt; explicit `$skill` invocation still works." It also holds UI metadata and MCP dependencies ([build skills](https://learn.chatgpt.com/docs/build-skills)). Other harnesses see it as an ordinary bundled file. `mattpocock/skills` ships one beside each skill ([example](https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/agents/openai.yaml)).

### Body syntax

| Syntax | Works in | Elsewhere |
| --- | --- | --- |
| `$ARGUMENTS`, `$0`, `$name` | Claude Code; Kiro CLI | No substitution documented in any other harness's skill docs, so the text reaches the model as written **[inferred]**. opencode substitutes it in commands, not in skills |
| `` !`command` `` and ` ```! ` blocks | Claude Code. opencode commands (not skills) | Literal text **[inferred]**. Claude Code itself documents the fallback for synced skills in a terminal session: "A `!` command line reaches Claude as literal text too" |
| `${CLAUDE_SKILL_DIR}`, `${CLAUDE_PROJECT_DIR}`, `${CLAUDE_SESSION_ID}`, `${CLAUDE_EFFORT}` | Claude Code | Literal text **[inferred]**. Droid has `${DROID_PLUGIN_ROOT}` for plugin skills only |
| `@file` references | Claude Code | Harness-specific |
| `/other-skill` references | Claude Code, Cursor, Copilot CLI, Droid, Devin, Kiro, Zed, VS Code as a user command | Codex writes `$skill`, opencode `@skill-id`, Pi `/skill:name`. Use the bare skill name in prose |

Claude Code's own page states the general rule: "Claude Code-only body features, such as dynamic context injection, don't function in claude.ai chat or through the API."

---

## 4. Subagents and parallel fan-out

### What varies

- **The tool's name.** `Agent` (Claude Code), `Task` (Cursor, Amp, Droid, opencode v1), `task` (Copilot), `spawn_agent` (Codex, Zed), `subagent` (opencode v2, Kiro), `delegate` (Goose), `run_subagent` (Devin), one tool per agent (Gemini CLI), nothing (Pi core). A skill that names a tool is wrong in most harnesses.
- **Whether the model may use it unprompted.** Codex refuses unless the skill asks explicitly (quote in §2). Goose disables it outside autonomous mode. Kiro needs `subagent` in a custom agent's tool list. Admins can turn it off in Devin ("subagents stay disabled no matter what this setting says") and in Codex (`agents.enabled`).
- **Fresh context.** The default everywhere except Codex, where a spawn can carry the parent's history, and Claude Code's separate fork feature. The skill has to ask for a clean context in words.
- **Parallelism.** Documented for all twelve except Gemini CLI. Caps differ: 20 in Claude Code, 5 in Goose, a configurable thread cap in Codex (default not stated). Goose times a subagent out after 5 minutes and Gemini CLI after 10 minutes or 30 turns.
- **Model choice.** Per call in Claude Code and Codex; per agent file in most; impossible in Amp and in Devin's prompt. Codex's tool text adds: "Do not set the `model` field unless the user explicitly asks for a different model."
- **Tool restriction.** Only through an agent definition file, never from the spawning prompt. "Read-only reviewer" is therefore an instruction, not a guarantee. Codex says so directly: custom agent instructions "don't create a separate read-only sandbox".
- **Nesting.** Forbidden in Gemini CLI, Goose and Droid, off by default in Devin, limited to one level in Cursor, and blocked for opencode's built-in `general`. Three layers in Claude Code. A reviewer subagent that spawns its own verifiers is not portable.
- **Definition files.** Every harness has its own format and directory (table in §2): Markdown, TOML, YAML recipes or plugin code. A skill folder cannot ship one that every harness finds. Cursor reading `.claude/agents/` is the only overlap documented.
- **Who reads the skill.** Codex tells the model: "Do not delegate reading, summarizing, or interpreting skill instructions to a subagent. Subagents may still perform task work when the selected skill allows it." ([`catalog_prompt.rs`](https://github.com/openai/codex/blob/main/codex-rs/ext/skills/src/catalog_prompt.rs))
- **Instructions the subagent gets.** Copilot's custom subagents skip repository instructions by default; Claude Code's Explore and Plan agents "start without CLAUDE.md and git status". The brief must carry everything.

### Wording the harnesses' own docs use

- Codex, example prompt: "Spawn one agent per point, wait for all of them, and summarize the result for each point." It also says a good prompt explains "how to divide the work, whether Codex should wait for all agents before continuing, and what summary or output to return."
- Codex, manual triggers: "spawn two agents," "delegate this work in parallel," or "use one agent per point."
- Goose, trigger keywords for parallel runs: "parallel", "simultaneously", "at the same time", "concurrently".
- Cursor and Droid both describe the mechanism as several tool calls in one message (quotes in §2).
- Claude Code: "Research the authentication, database, and API modules in parallel using separate subagents".

**Answer to the main question.** Yes: a conditional sentence works in every harness, because each one's model decides from prose whether to call its own delegation tool. Three conditions must be in the prose: an explicit request for subagents (Codex), "in the same response" (how parallelism is triggered in Claude Code, Cursor, Droid and Gemini CLI), and "fresh context, no conversation history" (Codex). And one prohibition: no invented tool call when the capability is missing (Pi, Goose in approval modes).

---

## 5. Prior art: published skills that orchestrate subagents or review code

**obra/superpowers** (v7.0.2, 2026-11-03) ships one skill tree to Claude Code, Codex, Cursor, opencode, Copilot CLI, Gemini CLI, Pi, Devin and others.

- **Skills speak in actions, and a per-harness reference maps them.** "Skills speak in actions ("dispatch a subagent", "create a todo", "read a file"). On Pi these resolve to the tools below." ([pi-tools.md](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/references/pi-tools.md)). The project's rule for porting: "**Editing skills to fit the harness.** Never. The fix goes in the tool mapping." ([porting guide](https://github.com/obra/superpowers/blob/main/docs/porting-to-a-new-harness.md))
- **Parallel dispatch**: "Issue all three subagent dispatches in the same response — they run in parallel". "Multiple dispatch calls in one response = parallel execution. One per response = sequential." ([dispatching-parallel-agents](https://github.com/obra/superpowers/blob/main/skills/dispatching-parallel-agents/SKILL.md))
- **Isolation**: "They should never inherit your session's context or history — you construct exactly what they need." (same file)
- **Fallback**: "If no subagent tool is available, do not fabricate `Task` calls; execute sequentially in the current session or explain that the optional subagent capability is not installed." (pi-tools.md). And in [executing-plans](https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md): "Your harness has no subagent tool … Never fabricate a dispatch; run the plan here."
- **The capability is declared degradable**: "if unavailable, those specific skills tell the model to do the work inline or report the missing capability — *never* to invent a `Task` call. Some harnesses gate this behind a config flag". (porting guide)
- **Code review input**: [requesting-code-review](https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/SKILL.md) resolves `BASE_SHA` and `HEAD_SHA` with `git rev-parse` or `git merge-base origin/main HEAD`, then fills a prompt template ([code-reviewer.md](https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/code-reviewer.md)) that has the reviewer run `git diff --stat [BASE_SHA]..[HEAD_SHA]`. It takes two SHAs, never a PR number, and does not call `gh`.
- **Reviewer is read-only by instruction**: "Your review is read-only on this checkout. Do not mutate the working tree, the index, HEAD, or branch state in any way." (code-reviewer.md)
- **It still says "Dispatch a `general-purpose` subagent"**, a Claude Code agent type, and leaves the translation to the reference files (Gemini: `generalist`).
- **It has no fallback inside the review skill itself.** The fallback lives in the plan-execution skills.

**mattpocock/skills `code-review`** (v1.3.2, 2026-10-29; [SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md))
- Frontmatter is `name` and `description` only. No `$ARGUMENTS`, no tool names.
- Delegation: "Both axes run as **parallel sub-agents** so they don't pollute each other's context … Start every sub-agent with a fresh context window." "Issue both sub-agent calls together, in the foreground, and aggregate the reports they return."
- Input: "Whatever the user said is the fixed point (a commit SHA, branch name, tag, `main`, `HEAD~5`, etc.). If they didn't specify one, ask for it." Then `git diff <fixed-point>...HEAD`.
- It checks before fanning out: "A bad ref or empty diff should fail here, not inside two parallel sub-agents."
- The brief carries its own context: the smell baseline is "pasted in full (the sub-agent has no other access to it)".
- No fallback for a harness without subagents.

**anthropics/skills `skill-creator`** ([SKILL.md](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md)) runs on Claude Code, Cowork and claude.ai, and the last has no subagents.
- Inline conditionals: "research in parallel via subagents if available, otherwise inline." "spawn a grader subagent (or grade inline)".
- A per-environment section: "because Claude.ai doesn't have subagents, some mechanics change." "No subagents means no parallel execution. For each test case, read the skill's SKILL.md, then follow its instructions to accomplish the test prompt yourself. Do them one at a time."
- It names the quality cost of the fallback: "This is less rigorous than independent subagents (you wrote the skill and you're also running it, so you have full context)".
- A softer form in `pptx`: "a subagent works well for this if you have one".

**OpenAI's skills** ([openai/skills](https://github.com/openai/skills), and the samples bundled in the Codex repo)
- The bundled skill-creator gates delegation: "when delegation is available and authorized" ([sample](https://github.com/openai/codex/blob/main/codex-rs/skills/src/assets/samples/skill-creator/SKILL.md)).
- `hatch-pet` asks first: "Unless explicitly forbidden by the user, use subagents for this run. If the user has not allowed the use of subagents, or the intent on subagent use is vague, then ask the user for permission to spawn subagents" ([SKILL.md](https://github.com/openai/skills/blob/main/skills/.curated/hatch-pet/SKILL.md)).
- Bundled scripts are addressed with a placeholder: `python "<path-to-skill>/scripts/inspect_pr_checks.py" --repo "." --pr "<number-or-url>"` ([gh-fix-ci](https://github.com/openai/skills/blob/main/skills/.curated/gh-fix-ci/SKILL.md)).
- A code search of `openai/skills` for "subagent" finds two skills. None does code review.

**Anthropic's code-review plugin** ([command](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/code-review/commands/code-review.md)) is the Claude-only design to move away from: `allowed-tools: Bash(gh pr diff:*), Bash(gh pr view:*), …`, a PR as its only target, and `gh` for every read. Its process is covered in [verifying-review-findings.md](verifying-review-findings.md).

**vercel-labs/agent-skills**: a code search for "subagent" in its `SKILL.md` files returns nothing. Not relevant here.

---

## 6. Getting the change under review

### What blocks `git` and `gh`

| Harness | Default for shell commands | Effect on review inputs |
| --- | --- | --- |
| **Codex** | Sandbox on. "Defaults include no network access and write permissions limited to the active workspace." "`<writable_root>/.git` is protected as read-only" ([approvals and security](https://learn.chatgpt.com/docs/agent-approvals-security)) | `git diff`, `git log`, `git merge-base`, `git show` work. `gh pr diff`, `glab`, `git fetch` need the network, so they prompt or fail. `git fetch` and `git worktree add` also write `.git` |
| **Claude Code** | "The sandbox is off by default." When on: "No direct route out. Connections go through a proxy … that checks each host against your allowed domains, which start empty." ([sandboxing](https://code.claude.com/docs/en/sandboxing)) | Permission prompts by default. With the sandbox on, `gh` needs an allowed domain |
| **Cursor** | In Auto-review mode, shell commands "run in the sandbox when possible"; sandbox network is "Blocked by default" ([run modes](https://cursor.com/docs/agent/security/run-modes)) | "Commands that need more access, like full network access … can't use the sandbox, so they go to the classifier instead." |
| **Zed Agent** | When sandboxed: "`.git` directories and linked worktree Git metadata remain readable but are not writable while sandboxed." "Network access is blocked unless you approve" ([sandboxing](https://zed.dev/docs/ai/sandboxing)) | Same shape as Codex |
| **Gemini CLI** | Sandbox is opt-in; default macOS profile is `permissive-open`: "Write restrictions, network allowed" ([sandbox](https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/sandbox.md)) | `gh` works when enabled; tool calls still need approval |
| **Copilot CLI** | Per-tool approval; sandbox through `/sandbox enable` ([about](https://docs.github.com/en/copilot/concepts/agents/about-copilot-cli)) | Prompts unless `--allow-tool='shell(git)'` |
| **Copilot cloud agent** | "By default, Copilot's access to the internet is limited by a firewall." GitHub hosts are always allowed ([firewall](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/customize-the-agent-firewall)) | GitHub reachable; GitLab not |
| **Droid, Kiro** | Sandbox off by default. When on, Droid's network is "Deny all except Factory's own domains" ([Droid](https://docs.factory.com/autonomy-and-safety/sandbox), [Kiro](https://kiro.dev/docs/sandbox)) | `gh` needs an allowed domain |
| **Background subagents** | Devin: "Any tool that has not been pre-approved is automatically denied." Codex non-interactive: "an action that needs new approval fails" | A finder that needs approval for a command cannot get it |

OpenAI's own curated skill shows the cost of depending on `gh` under Codex: "Run all `gh` commands with elevated network access." "If sandboxing blocks `gh auth status`, rerun it with `sandbox_permissions=require_escalated`." ([gh-address-comments](https://github.com/openai/skills/blob/main/skills/.curated/gh-address-comments/SKILL.md))

### What the harnesses' own review features do

- **Codex `/review`** takes four local targets and never a PR number: "**Review against a base branch** finds the merge base and reviews your branch diff. **Review uncommitted changes** includes staged, unstaged, and untracked files. **Review a commit** … **Custom review instructions**" ([code review](https://learn.chatgpt.com/docs/code-review)). Its prompt hands the reviewer a resolved SHA: "The merge base commit for this comparison is {{merge_base_sha}}. Run `git diff {{merge_base_sha}}` to inspect the changes" ([`review_request.rs`](https://github.com/openai/codex/blob/main/codex-rs/prompts/src/review_request.rs)). PR review is a separate cloud feature.
- **Cursor Agent Review** compares "all local changes against your main branch" ([agent review](https://cursor.com/docs/agent/agent-review)).
- **Anthropic's plugin** reads everything through `gh` (§5).
- **Superpowers and Matt Pocock** take a ref or two SHAs and use local `git` only (§5).

The pattern across the portable designs: the orchestrator resolves the target to commits once, and reviewers only run local read-only `git`.

---

## 7. Scripts bundled in a skill

### How the model learns the skill's directory

- **Spec**: the catalog's `location` "gives the model a base path for resolving relative references in the skill body", or an activation tool can append "Skill directory: /home/user/.agents/skills/pdf-processing".
- **Claude Code**: `${CLAUDE_SKILL_DIR}`, "The directory containing the skill's `SKILL.md` file."
- **Codex**: the skills list "also includes each skill's file path", and the system prompt says: "When `SKILL.md` references relative paths (e.g., `scripts/foo.py`), resolve them relative to the directory containing that expanded `SKILL.md` first" ([`catalog_prompt.rs`](https://github.com/openai/codex/blob/main/codex-rs/ext/skills/src/catalog_prompt.rs)).
- **Gemini CLI**: on activation "The `SKILL.md` body and folder structure is added to the conversation history" and "The skill's directory is added to the agent's allowed file paths".
- **opencode**: "Provides the skill's base directory and a sample of up to ten supporting file paths." "Paths written inside the skill are relative to the directory containing `SKILL.md`."
- **Copilot CLI**: "Copilot automatically discovers all of the files in the skill's directory and makes them available alongside the skill's instructions."
- **Pi**: "Pi tells the model where the skill lives so it can resolve those paths."
- **Amp**: "The agent can access these files by paths relative to the skill directory."
- **Cursor**: "Reference scripts in your `SKILL.md` using relative paths from the skill root."
- **Zed**: "Global skills under `~/.agents/skills/` are accessible to the agent even though they're outside your project."
- **Goose, Droid, Kiro, Devin**: supporting files are "available" to the agent; how the path is conveyed is not described **[unverified]**.

### Pitfalls

- **The spec contradicts the shells.** The scripts guide says paths in code blocks "are relative to the **skill directory root**, because the agent runs commands from there". Claude Code says otherwise: "Claude Code runs each command in the session shell's current working directory." A bare `bash scripts/x.sh` therefore runs against the project, not the skill, unless the model rewrites the path. Every harness above relies on the model doing that rewrite.
- **Subagents do not know the skill directory.** They get only the brief. A finder told to "read `references/security.md`" cannot resolve it.
- **Reading outside the workspace can prompt.** The spec asks clients to "allowlist skill directories", and Gemini CLI and Zed do. Cursor's "Workspace" read access means "Anything outside needs your approval unless it's on your Read Allowlist" ([run modes](https://cursor.com/docs/agent/security/run-modes)). A user-level skill lives outside the workspace by definition.
- **Executable bits get lost.** Superpowers: "Packagers can strip executable bits — skill prose invokes bundled scripts through their interpreter." "A bare `scripts/foo.sh` or `./foo.js` in a skill then fails with `Permission denied`" ([porting guide](https://github.com/obra/superpowers/blob/main/docs/porting-to-a-new-harness.md)). This repo links instead of copying, so modes survive, but the interpreter form costs nothing.
- **Symlinked skill folders.**
  - Documented as supported: Claude Code and Codex (quotes in §2).
  - Zed: a symlinked folder works since [#58088](https://github.com/zed-industries/zed/issues/58088) (closed as completed, 2026-06-01). A symlinked `SKILL.md` *file* is not discovered; [#64992](https://github.com/zed-industries/zed/issues/64992) was closed as not planned. This repo links folders, so it is unaffected.
  - Gemini CLI globs `*/SKILL.md` under each root ([`skillLoader.ts`](https://github.com/google-gemini/gemini-cli/blob/main/packages/core/src/skills/skillLoader.ts)); whether that follows a linked folder is **[unverified]**.
  - Cursor, opencode, Copilot, Amp, Goose, Pi, Droid, Devin, Kiro: not documented **[unverified]**.
  - Whether `${CLAUDE_SKILL_DIR}` expands to the link or to its target is **[unverified]**. A script should not assume either; `../other-skill/` resolves through the target, into the clone's `skills/`.
- **The same skill seen twice.** This repo links each skill into `~/.claude/skills`, `~/.codex/skills`, `~/.cursor/skills`, `~/.gemini/skills` and `~/.config/opencode/skills`. Cursor reads the first three of those; opencode reads its own and `~/.claude/skills`. opencode resolves duplicates by ID ("the source registered later supplies the skill"), Claude Code by target, Amp by first match. Codex does not merge. Cursor's rule is **[unverified]**.

---

## What this means for a portable `do-code-review` skill

### The lowest common denominator one `SKILL.md` can rely on

1. **A folder `do-code-review/` with `SKILL.md`**, frontmatter `name` (equal to the folder name) and `description` (under 1024 characters, what it does and when to use it). Nothing else is read everywhere.
2. **The model reads the whole body as plain Markdown.** No substitution, no injection, no includes. Under 500 lines and about 5,000 tokens.
3. **The model can read files and run shell commands**, subject to approval. `git` is present and the working directory is the project.
4. **Local read-only `git` works**: `rev-parse`, `merge-base`, `diff`, `log`, `show`, `status`.
5. **The model knows, or can work out, the absolute path of the skill folder**, and can read other files in it on demand.
6. **Free text after the skill name reaches the model** as part of the user's request in every harness that has user invocation (appended as `ARGUMENTS: …` in Claude Code, as a user request in Pi, as extra context in Kiro and VS Code). The model can also be asked in prose with no command at all.
7. **A sequential, single-context run is always possible.** Parallel subagents are an optimisation the skill may request, not a foundation.

### Avoid or guard

| Feature | Rec |
| --- | --- |
| `context: fork`, `agent`, `model`, `effort`, `hooks`, `shell` in frontmatter | Avoid. They are no-ops elsewhere, `agent` collides with Devin CLI, and a forked skill cannot be the orchestrator the user talks to |
| `allowed-tools` | Avoid. Tool names are per harness, and the skill must work when nothing is pre-approved |
| `disable-model-invocation` | Optional. Honoured by seven harnesses and ignored by the rest, so never depend on it to stop an automatic run |
| `$ARGUMENTS` and other placeholders | Avoid. Write "the target is whatever the user gave after the skill name or in their request; if there is none, review the current branch against its merge-base with the default branch" |
| `` !`git diff` `` injection | Avoid. Tell the model to run the command |
| `${CLAUDE_SKILL_DIR}` | Avoid. Write "this skill's `scripts/x.sh`, by its absolute path" |
| Tool names (`Agent`, `Task`, `TodoWrite`, `Bash`) and agent types (`general-purpose`, `Explore`) | Avoid. Use action words: "start a subagent", "run", "read" |
| Custom agent files | Do not ship any. Put each reviewer's brief in the skill as a prompt template the orchestrator fills and passes in the spawn prompt |
| A per-subagent model | Do not set one. At most: "if you can choose, a cheaper model is fine for X". The verifier-model question in the companion note stays a Claude-only option |
| Nested subagents | Do not use. The main agent spawns finders, then spawns verifiers itself. One level |
| `gh`, `glab`, `git fetch` | Guard. Use only for a PR or MR target, once, in the main agent, before any fan-out. On failure, say what was blocked and ask for a local ref |
| `git worktree add`, checkouts, any write to `.git` | Guard. Blocked by the Codex and Zed sandboxes. This affects recommendation 7 of the companion note (a throwaway worktree per verifier) |
| Bundled scripts | Keep them optional, POSIX `sh`, called as `sh "<skill dir>/scripts/x.sh"`. Everything a script does must also be described well enough to do by hand |
| References the subagents need | Paste them into the brief. Do not tell a subagent to open a file in the skill folder |

### Recommended wording for optional fan-out with a sequential fallback

**Rec:** resolve the target first, in the main agent, and fail there (Matt Pocock's rule, §5). Then:

```markdown
## Run the finder passes

There are N passes, listed below. Each is independent and read-only.

**If you have a tool that starts subagents** (a separate agent with its own
context that you give a prompt and get a report from), this skill asks you to
use it:

- Start one subagent per pass, all in the same response, so they run in parallel.
- Give each a fresh context. Do not fork or share this conversation's history.
- Each prompt is the pass's brief below, filled in and pasted in full, plus the
  base and head commits and the diff command. A subagent sees nothing else: not
  this skill, not this conversation, not the other passes.
- Leave the model and agent type at their defaults.
- Wait for every report before going on. If the harness limits how many run at
  once, start the rest as slots free up.

**If you have no such tool**, or a spawn is refused, fails or times out, do not
invent a tool call and do not treat the missing report as "no findings". Run
that pass yourself: one pass at a time, in the order listed, writing down its
findings before you start the next. Read only what the pass's brief names.

Say in the report which passes ran as subagents and which you ran yourself.
```

Why each clause is there:

- "this skill asks you to use it": Codex spawns only on an explicit request from the user or a skill (§2).
- "all in the same response": the trigger for parallel execution in Claude Code, Cursor, Droid and Gemini CLI (§2, §5).
- "fresh context … do not fork": Codex can fork the full history; the verify step's isolation depends on it not doing so (§4, companion note).
- "pasted in full": subagents cannot resolve skill-relative paths, and Codex forbids delegating the reading of skill instructions (§4, §7).
- "Leave the model and agent type at their defaults": names do not carry over, and Codex's tool forbids setting a model unprompted (§4).
- "start the rest as slots free up": Goose caps at 5, Claude Code at 20 (§2).
- "do not invent a tool call": Superpowers' rule for Pi (§5).
- "refused, fails or times out … not 'no findings'": Goose returns nothing from a failed or timed-out subagent (§2), and the companion note requires failing open.
- "which passes ran as subagents": the single-context fallback is weaker, as skill-creator admits (§5), so the report should say so.

**Rec:** keep the number of finders at five or fewer so one wave fits every documented cap, and keep each pass small enough to finish inside Goose's five-minute default.

**Rec:** use the same block for the verify step, with "one subagent per finding", spawned by the main agent.

**Rec:** set `compatibility` to something like "Needs git and a shell. Uses subagents when the harness has them; gh or glab only for PR targets." It is the spec's place for this, harmless where ignored, and visible to the model wherever the full file is loaded.

### Open questions

1. **Does the conditional wording actually trigger parallel subagents in each harness?** Every claim above comes from docs. Nothing was run. A smoke test per installed harness (Claude Code, Codex, Cursor, Gemini CLI, opencode) would settle it: does the model spawn, in parallel, with a clean context, and does it fall back cleanly when the tool is disabled?
2. **Codex V2's default fork behaviour.** Does a plain "fresh context" instruction produce `fork_turns: "none"`? Superpowers needed a Codex-specific note to get it **[second-hand]**.
3. **Should the skill ship a `references/harness-notes.md` in the Superpowers style?** It would map "start a subagent" to each harness's tool. It costs upkeep and Superpowers itself warns "Trust your actual tool list over any table". The neutral prose may be enough.
4. **How does the verify step reproduce a finding on the base commit without `git worktree add`?** Options: ask for approval once, export the base tree with `git archive` into a temp directory, or downgrade to a static check and return UNVERIFIED under a sandbox.
5. **PR targets under a network sandbox.** Is "ask the user to approve one `gh pr view`/`gh pr diff` call, else ask for a local ref" acceptable, or should the skill accept only local refs as Codex `/review` does?
6. **How should the skill behave when it is itself running inside a subagent** (for example under `implement-ticket`)? In Gemini CLI, Goose, Droid and Devin it will have no subagent tool there and will take the sequential path. Is that an acceptable quality drop for an unattended run, or should the caller invoke it from the top level?
7. **Arguments in Codex, Cursor, Droid, Zed and Gemini CLI.** The docs do not say how trailing text reaches the model **[unverified]**. The prose rule above assumes it arrives as part of the user message.
8. **Duplicate discovery in Cursor**, which reads three of the directories this repo links into.

### Side findings for this repo (no change made)

- The README says Goose reads only `AGENTS.md`. Goose now loads skills from `~/.agents/skills`, `.agents/skills` and `~/.claude/skills` (§2).
- `~/.codex/skills` is the deprecated Codex location; the documented one is `~/.agents/skills` (§2).
- `~/.agents/skills` alone would reach Codex, Gemini CLI, opencode, Cursor, Copilot, Amp, Goose, Pi, Droid, Devin and Zed. ADR 0001 chose "No hub", so this is a trade-off to revisit, not a correction.
- `run-review`'s "reports `BLOCKED` on other agents" is the behaviour `do-code-review` is meant to remove.

## Gaps in the evidence

- No harness was run. Every behaviour is as documented or as read in source on 2026-11-26.
- Unknown-frontmatter handling is undocumented for Cursor, Copilot, Amp, Goose, Droid, Devin and Kiro.
- Nesting is undocumented for Copilot CLI, Amp, Zed, Kiro and Codex V2.
- Symlinked skill folders are documented only for Claude Code and Codex.
- Gemini CLI's parallel subagent dispatch is confirmed only by a third-party repository.
- Pi's own skill directory names were not on the page fetched.
- The agentskills.io client list renders client-side and was not captured.
- Not studied: Antigravity, Cline, Roo Code, Qwen Code, OpenHands, Junie, Aider, Warp.
