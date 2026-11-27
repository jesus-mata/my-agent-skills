# Publishing to a local-markdown tracker

The tracker is a folder, so a file in it is already a published ticket: anything scanning for
open tickets will find it. That is why drafts are written outside the repo, and why publishing
here is a copy.

On the human's yes, for each draft in dependency order:

1. Copy it to `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, next to the spec.
2. Put the title and the triage state above `## Parent`:

   ```markdown
   # <NN>: <Ticket title>

   Status: ready-for-agent
   ```

   Use `ready-for-human` for a human slice and `needs-info` for a held ticket, with the strings
   from `triage-labels.md`.
3. Write blockers as their numbers, `01 <title>: needs ...`, in `## Blocked by`. If the tracker
   doc gives ticket files a blocking line of its own, such as `Blocked by: 01, 02` near the top,
   write that line too.

**Answered gaps** go at the bottom of the spec file, as the tracker doc says for comments: under
`## Comments`, created if it is missing, with `### Decided while cutting` below it. Everything
above `## Comments` stays as it is.

**Read-back**: each file exists at its path, its `Status:` line is right, every number under
`## Blocked by` is a file in the folder, and its Parent line names the spec's path.

**Hand-off**: a local spec has no issue number, so give the paths of the frontier tickets instead
of a `/do-spec` command.
