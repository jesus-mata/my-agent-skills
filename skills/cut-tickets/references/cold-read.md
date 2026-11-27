# The cold read

You have read the spec, so you cannot see what a ticket leaves out: your memory fills it in. A
**cold reader** has only the drafts and the repo, the same as the agent that will build them.

## Run it

Start one sub-agent with this brief and nothing from the conversation:

```
You are about to implement tickets, one at a time, with nobody to ask. Read each ticket in
<drafts folder>. The repo is <repo path>; read it at commit <base commit> and change nothing.
You have only the ticket and the repo: do not open the spec that a ticket names under Parent,
and do not use one ticket to fill a hole in another. Create nothing outside a temporary folder
of your own, and delete it when you finish. Code that a blocker will create does not
exist yet; you know about it only what the ticket says under "From" and "Builds on".

For each ticket, list:
(a) each question you would have to guess the answer to, and what goes wrong if you guess the
    other way
(b) each pointer that does not resolve: the symbol is not defined in the file named
(c) each criterion you could not prove with a test at the seam the ticket names, and why

Leave out anything the ticket says is your choice, anything it settles with "stop and report" or
a "By reading" line, and any question whose answer cannot change a criterion, a contract or what
a later ticket relies on. Answer "none" for a ticket with nothing to list.

Reply as one section per ticket, with (a), (b) and (c) as numbered lists.
```

Without sub-agents, do the read yourself, one ticket at a time, with the spec closed.

## Close each finding

- **A source answers it** → write the answer into the ticket, citing the source.
- **No source answers it, and it meets the gap test of step 3** → it is a gap. It goes in the
  after-approval message of step 5, with your recommended answer.
- **It is the builder's choice** → leave the ticket as it is. When the reader could not tell,
  name the choice on the ticket's `Free` line, after checking that neither answer breaks a
  criterion of a later ticket.
- **A criterion that no test at the seam can prove**, under (c) → make it observable, by naming a
  variation of the seam (a dependency made unavailable, a lower configured value) or rewording
  its "then". If it still cannot be tested, move it to a `By reading` line under Verification,
  where the reviewer picks it up. A criterion that only restates another one goes.
- **A hole in the repo or the spec, not in the ticket** (the gate is red, a claimed test is
  missing) → it is a mismatch found late. Confirm it yourself, cut the slice that repairs it as
  step 3 says, write its ticket, and put both in the after-approval message.

## When it is closed

Run a second cold read, with a new sub-agent, only when closing the first one changed a
criterion or something a ticket promises to a later ticket. Give it the tickets that changed and
any ticket written since the first round. No ticket is read more than twice: a third reader
always finds something, and each round costs about as much as the rest of the run. A ticket
written after the second round still gets one read of its own.

The cold read is closed when every ticket has been read at least once and every finding of the
last round has one of the outcomes above. Tell the human in the hand-off how many rounds ran and
what the last one found.
