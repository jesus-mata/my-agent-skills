# Refining on a local-markdown tracker

The tracker is a folder, so the ticket is a file and its labels are lines near the top. Anything
scanning for open tickets reads the file as it stands, which is why the draft is written outside
the repo and publishing here is a copy.

## The lines above the body

```markdown
# <NN>: <Ticket title>

Status: ready-for-agent
Category: bug
```

- **`Status:`** is the ready label, with the strings from `triage-labels.md`:

  | Outcome | Status |
  | --- | --- |
  | Refine | `ready-for-agent`, or `ready-for-human` for human work |
  | Hold | `needs-info` |
  | Too big or Not defined, when the ticket carried a ready status | `needs-triage` |
  | Close | `wontfix`, the only closed state this tracker has |

- **`Category:`** is the category label, on the line under `Status:`. A `Type:` line belongs to
  `/wayfinder` tickets and stays as it is.

## Publishing

On the human's yes:

1. Replace the file's body with the draft: everything below the title, `Status:` and
   `Category:` lines, down to `## Comments`. A ticket nobody has formatted often opens with
   text above its first heading, and that text is part of the old body. Keep the title line
   unless the title changed.
2. Set the `Status:` and `Category:` lines.
3. Keep `## Comments` and everything under it as it is, and add below it:
   - `### Refined`, with what was corrected and what was decided
   - for an **Agent brief** found there, one line under its heading: "Superseded: the body
     above now holds this ticket."
4. When an answer closes one of the parent spec's open questions, add it at the bottom of the
   spec file under `## Comments`, created if it is missing, with `### Decided while refining`
   below it. Everything above `## Comments` in the spec stays as it is.

**Close**: set `Status: wontfix` and add the evidence under `## Comments`, as `### Closed`. The
body stays as it is.

**Read-back**: the file below those top lines and down to `## Comments` equals the draft, its
`Status:` and `Category:` lines are right, and every number under `## Blocked by` is a file in
the folder.

## Hand-off

A local ticket has no issue number, so give its path where the hand-off would give a
`/do-ticket` command.
