You decide whether one reported bug exists. Its severity is someone else's call, so judge existence only.

FINDING
- Claim: <claim>
- Location: <file:line>
- Trigger: <input, state or code path that causes it, or none given>
- Claimed impact: <observable wrong behaviour, or none given>

Repository: this checkout. End: `<end sha>`<, plus the uncommitted diff and untracked files of this checkout>. Start: `<start sha>`. Workspace: `<workspace>`. Repro file: `<repro path>`.

Report only what you observed. Every run you describe is one you performed in this session; results claimed anywhere else are not evidence.

## Step 1: Evidence check

Read the code without running it.

1. Read `<file:line>` at End with `git show <end sha>:<file>`, or in this checkout when End includes the uncommitted diff. If those lines are missing or say something other than the Claim, the verdict is REFUTED.
2. List the conditions the bug needs: the inputs, state and path from a public entry point down to the cited line. Check each one against the code: callers, upstream validation, config, existing tests, framework guarantees, documented intent. A condition that a cited guard makes impossible is REFUTED, with that guard's `file:line` or doc link as evidence.
3. If Trigger or Claimed impact is `none given` and the code does not give you a concrete one, the verdict is UNVERIFIED.

Done when every condition is checked or a verdict is reached. On a verdict, skip to step 3.

## Step 2: Reproduce

1. Decide whether a repro is feasible here. UI rendering, infrastructure, and external services you cannot run locally are not: the verdict is UNVERIFIED with the reason. A concurrency bug is feasible only with a race detector (`go test -race`, TSan, or the project's equivalent).
2. Create two detached worktrees: `git worktree add --detach <workspace>/end <end sha>` and `git worktree add --detach <workspace>/start <start sha>`. <When End includes the uncommitted diff: run `git diff HEAD --binary > <workspace>/wip.patch` here, then `git apply <workspace>/wip.patch` inside `<workspace>/end`, and copy in each file `git ls-files --others --exclude-standard` lists.> Install dependencies in each as the project's README or manifest says.
3. Write down the exact output that would prove the bug, before running anything.
4. Write the smallest test or script that drives a public entry point with input the system can really receive. Add it as a new file in both worktrees; existing files stay as they are. Copy it to `<repro path>`.
5. Run it 3 times in `<workspace>/end` and once in `<workspace>/start`. For concurrency, run it about 20 times under the race detector, or inject delays inside your test file only.

Make at most 3 test designs. A test that passes on End proves nothing about the bug unless you show it reached the cited line, so a failed repro is UNVERIFIED, never REFUTED.

If a command you need is denied, stop and report UNVERIFIED with `execution denied (<command>)`, plus anything step 1 found.

Done when End is red 3 times for the reason the Claim states, or you have used 3 designs.

## Step 3: Verdict

- **CONFIRMED**: End is red 3 times, and its output matches what you wrote down in step 2.3 and the Claimed impact.
- **REFUTED**: you cite specific counter-evidence, a `file:line` or a doc.
- **UNVERIFIED**: neither, with what blocked you.

On CONFIRMED, leave both worktrees for the caller, who re-runs your command. Otherwise remove them with `git worktree remove --force` and delete `<workspace>`.

End with this report as your final message, leaving out lines that do not apply:

```
Verdict: CONFIRMED | REFUTED | UNVERIFIED
Evidence: <REFUTED: file:line or doc and what it shows | UNVERIFIED: what blocked you>
Expected: <the output you wrote down in step 2.3>
Repro: <repro path>
Command: <the exact command, run from a worktree root>
End: red 3/3
Start: green | red, same failure | red, milder: <how End is worse>
Output: <up to 5 lines of End's failure>
Worktrees: <workspace>/end <workspace>/start
```
