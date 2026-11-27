---
name: develop-ticket
description: "Develops a ticket or issue on the current branch: reads it, codes it test-first, validates and commits. Use when a ticket's code must be written on an assigned branch, by hand or from an orchestrator. For the full pipeline to an MR, use /implement-ticket."
argument-hint: <issue-number>
---

# Develop ticket

Implement ticket $ARGUMENTS on the current branch. E2E, review, pushing and merging belong to the caller.

## Steps

1. **Read the ticket's body and comments**, by the origin remote: run both `gh issue view <n>` and `gh issue view <n> --comments`, because `--comments` alone can omit the body, or `glab issue view <n> --comments`. The body is the source of truth; comments add context, and the body wins where they conflict. The exception is a comment headed `## Agent Brief`: the latest one is the ticket and supersedes the body. Take the body's acceptance criteria verbatim. If it lists none, derive checkable statements of observable behaviour from its stated goal. With no derivable goal, stop with `RESULT: BLOCKED`: criteria come from the ticket, never from the diff.
2. **Read the parent spec, if the ticket names one** in a `## Parent` section or as its parent issue. It is background: the ticket sets the scope and wins where the two disagree, and each disagreement goes in the report. The spec's other criteria belong to their own tickets. If an `Assumes` line of the ticket does not hold, stop with `RESULT: BLOCKED`, naming it.
3. **Implement** test-first with `/mattpocock-skills:tdd`, following YAGNI and one-liner solutions. Done when every acceptance criterion is met and you can name the test that proves each one.
4. **Validate.** Done when a full pass of both checks changes no code.
   - Run the repo's formatter in write mode on the files this ticket changed, accepting its changes to lines you did not write, then its linter and typecheck, all before `/run-tests`. Find their commands in `CLAUDE.md`/`AGENTS.md`, then `package.json`/`Makefile`/`justfile`, then the ecosystem's convention. Fix what they report, and note any tool the repo lacks.
   - Run `/run-tests --integrations`. Fix every `FAIL` tier. A `NOT FOUND` tier is fine while another tier is `PASS`. Stop with `RESULT: BLOCKED` on any `BLOCKED` tier, or if no tier is `PASS`.
5. **Commit** with a conventional commit that references the issue, such as `feat: add export (#42)`.

## Report

End with the acceptance criteria, each with the test that proves it or the reason no test can, any disagreement between the ticket and its spec, any tools noted as missing, and a last line of `RESULT: PASS`, `RESULT: FAIL` for a failure you could not resolve, or `RESULT: BLOCKED` with the reason.
