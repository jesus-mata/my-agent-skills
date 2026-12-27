# The cold read

You and the author know what the doc means to say, so neither of you sees what it leaves out. A
**cold reader** has only the doc and the repo, the same as the agent that will build from it.

## Run it

Start one sub-agent with this brief and nothing from the conversation. Without sub-agents, tell
the author to paste the brief into a fresh session, and wait for the result.

```
You are about to build from the design doc at <path>, with nobody to ask. The repo is <repo
path>. You have only the doc and the repo; change nothing.

List only problems that would make the build wrong or the design fail:
(a) each question whose answer you would have to guess, where a wrong guess changes scope,
    stored data, security, a contract or behaviour a user sees
(b) each pair of statements in the doc that contradict each other, and each statement about the
    current system that the code contradicts
(c) each goal, constraint or quality scenario that the design does not meet, or that nothing in
    Testing approach would prove
(d) each failure of a dependency or a half-finished step whose outcome the doc does not decide
(e) the doc was built as written and had to be undone six months later: the most likely causes
    that the doc does not already name, three at most

For each one, quote the line it concerns and say what goes wrong. Leave out style, wording and
anything the doc leaves to the implementer or already lists as open. Answer "none" for a letter
with nothing to list.
```

For a Direct doc, drop (e).

## Close each finding

Check each finding against the doc and the code first; a cold reader is often wrong. Drop the
ones that don't hold, and say which. Show the author the rest as one numbered list, each with
your recommended answer. The author rules on every one:

- **It holds, and the author settles it** → apply it with the table in step 2 of
  [review-pass.md](review-pass.md).
- **It holds, and the author cannot settle it yet** → an Open decision or a marker. The doc
  stays In review.
- **The author accepts the risk** → a line under "Risks and unknowns" that says it is accepted
  and why.
- **The author rejects it** → nothing changes in the doc.

One cold read per doc. Run a second only when closing the first changed a hard-to-reverse
decision: further rounds add more false findings than real ones.

Closed when every finding has one of these outcomes.
