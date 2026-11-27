# The cold read

You have read the old ticket, its comments and the code, so you cannot see what the draft leaves
out: your memory fills it in. A **cold reader** has only the draft and the repo, the same as the
agent that will build it.

## Run it

Start one sub-agent with this brief and nothing from the conversation:

```
You are about to implement one ticket, with nobody to ask. Read the ticket at <draft path>. The
repo is <repo path>; read it at commit <base commit> and change nothing. You have only the
ticket and the repo: do not open the issue it came from, its comments, or a spec it names under
Parent. Create nothing outside a temporary folder of your own, and delete it when you finish.

List:
(a) each question you would have to guess the answer to, and what goes wrong if you guess the
    other way
(b) each pointer that does not resolve: the symbol is not defined in the file named
(c) each criterion you could not prove with a test at the seam the ticket names, and why

Leave out anything the ticket says is your choice, anything it settles with "stop and report" or
a "By reading" line, and any question whose answer cannot change a criterion or a contract.
Answer "none" for a list with nothing in it.

Reply with (a), (b) and (c) as numbered lists.
```

Without sub-agents, do the read yourself with the old ticket and the conversation set aside,
one section of the draft at a time.

## Close each finding

In a ticket that was already in the format, its lines are settled, as step 6 says: a finding
changes the draft only where it touches a line this run changed or added. Every other finding
is a doubt for the after-approval message.

- **A source answers it** → write the answer into the draft, citing the source.
- **No source answers it, and it meets the gap test of step 5** → it is a gap. It goes in the
  after-approval message of step 6, with your recommended answer.
- **It is the builder's choice** → leave the draft as it is. When the reader could not tell,
  name the choice on the `Free` line.
- **A pointer that does not resolve**, under (b) → find where the symbol is defined at the base
  commit and correct the pointer, or remove it.
- **A criterion that no test at the seam can prove**, under (c) → make it observable, by naming
  a variation of the seam (a dependency made unavailable, two requests in flight) or rewording
  its "then". If it still cannot be tested, move it to a `By reading` line under Verification,
  where the reviewer picks it up. A criterion that only restates another one goes.

## When it is closed

Run a second cold read, with a new sub-agent, only when closing the first one changed a
criterion. The draft is read twice at most: a third reader always finds something, and each
round costs about as much as the rest of the run.

The cold read is closed when every finding of the last round has one of the outcomes above.
Tell the human in the hand-off how many rounds ran and what the last one found.
