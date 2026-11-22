# Verifying AI code-review findings

Research notes for a **verify** step in an agent code-review skill. Reviewers emit bug findings. Each High or Critical finding then goes to its own verifier subagent, which:

1. checks the evidence statically: the cited lines exist, and nothing refutes the finding (callers, upstream validation, framework guarantees);
2. tries to reproduce it with a minimal test through a public entry point, run on both the PR branch and the base branch;
3. returns CONFIRMED, REFUTED or UNVERIFIED.

REFUTED findings are dropped.

Researched 2026-11-22. Every claim links to its source.

- **[unconfirmed]** marks claims I could not check against a primary source.
- **Rec:** marks my own recommendations, as opposed to evidence.
- This note builds on [adversarial-testing-with-ai.md](adversarial-testing-with-ai.md), which covers the oracle problem, judge isolation, self-preference, correlated errors, the TestGen-LLM, JiTTest and agentic PBT pipelines, and the confirmation checklist for failing tests. Those points are referenced here, not repeated.
- Several papers cited are 2026 preprints that have not been replicated. Vendor precision figures are self-reported, and each vendor defines its metric differently.

---

## Summary

1. **Per-finding verifier subagents are the industry default.** Anthropic's code-review plugin, `/security-review`, the security-review GitHub Action and managed Code Review all add a separate verify pass after finding. Cursor Bugbot did too, before it went agentic (sources in §1). Your protocol matches this.
2. **Reproduction is the one high-precision signal, and it is rare.** The systems that publish strong precision all rely on a check with a yes/no answer: a crash or sanitizer report, a sandbox PoC, or a fail-to-pass test. Examples are Naptime, AIxCC, Anthropic's zero-days work, Aardvark and Codex Security. Most code-review products only *read* the code (§1, §2).
3. **Reproduction fails most of the time, even for good systems.** Success rates are about 25–37% (LIBRO, Google BRT, Otter, Issue2Test). **A failed reproduction must never mean REFUTED** (§3).
4. **"The test fails" is a weak signal.** In Google's BRT study, 85% of generated tests failed on buggy code, but only 34% of those were plausible fail-to-pass tests. Comparing against base and checking the failure reason are what make a test meaningful ([Cheng et al. 2025](https://arxiv.org/abs/2502.01821)).
5. **Verifiers can be steered by framing.** Describing a change as safe sharply cuts LLM detection, and false assurances count for more than true evidence. Hide the reviewer's reasoning, confidence and the PR's self-description from the verifier (§3).
6. **Self-scored confidence is close to noise.** Greptile found an LLM's 1–10 severity judgment of its own comments "nearly random". Anthropic's plugin moved from 0–100 scores to binary validation. Use evidence-based verdicts, not scores (§1).

---

## 1. What the industry does: AI code-review products

| Product | Separate verifier? | Executes code? | Gate and what happens to the rest |
|---|---|---|---|
| **Claude Code code-review plugin (current)** | Yes. "For each issue found… launch parallel subagents to validate the issue". It uses Opus for bugs and Sonnet for CLAUDE.md issues ([command](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/code-review/commands/code-review.md)) | No | "Filter out any issues that were not validated", so unvalidated findings are dropped (fail-closed). The validator gets "the PR title and description along with a description of the issue". Finders are told "If you are not certain an issue is real, do not flag it" |
| **Claude Code code-review plugin (Nov 2025)** | Yes. A parallel Haiku scorer per issue, 0–100 rubric ([commit b85cc447](https://github.com/anthropics/claude-code/blob/b85cc4474f22c23d540363fe842889420339bddb/plugins/code-review/commands/code-review.md)) | No | "Filter out any issues with a score less than 80". Later replaced by binary validation |
| **`/security-review`** | Yes. "for each vulnerability… create a new sub-task to filter out false-positives… as parallel sub-tasks" ([command](https://github.com/anthropics/claude-code-security-review/blob/main/.claude/commands/security-review.md)) | No | "Filter out any vulnerabilities where the sub-task reported a confidence less than 8" |
| **claude-code-security-review Action** | Two stages: regex hard exclusions (DoS, rate limiting, open redirect, memory safety in non-C files…), then one Claude call per finding with the full file and a list of "precedents" ([repo](https://github.com/anthropics/claude-code-security-review), `claudecode/findings_filter.py`, `claude_api_client.py`) | No | Excluded findings are logged with stage and reason, not deleted. **If the verifier call fails, the finding is kept** ("keep it with warning"), so it fails open. The scanner prompt says "Only flag issues where you're >80% confident of actual exploitability" |
| **Claude Code Review (managed)** | Yes. "Verify: a verification step checks the candidate findings against the code and filters out false positives" ([docs](https://code.claude.com/docs/en/code-review)) | No. It works "without building or running your code" | Anthropic reports "less than 1% of findings are marked incorrect", about $15–25 and about 20 minutes per review ([blog](https://claude.com/blog/code-review)). Cost grows with "how many candidate issues need verification" ([costs](https://code.claude.com/docs/en/code-review-costs)) |
| **Claude Code ultrareview** | Yes | Yes, in a cloud sandbox: "every reported finding is independently reproduced and verified" ([docs](https://code.claude.com/docs/en/ultrareview)) | 5–15 minutes, $5–25. **[unconfirmed]**: the docs do not describe how findings are reproduced |
| **Cursor Bugbot (original)** | "Run eight parallel passes with randomized diff order", then "Majority voting", then "a validator model to catch false positives", then "Dedupe against bugs posted from previous runs" ([blog](https://cursor.com/blog/building-bugbot)) | Not described | Since autumn 2025 it is "fully agentic". **[unconfirmed]** whether voting and the validator survived. Resolution rate rose from 52% to over 70% ([same](https://cursor.com/blog/building-bugbot)). Rules that draw negative feedback get disabled ([learning](https://cursor.com/blog/bugbot-learning)) |
| **GitHub Copilot code review** | No dedicated verifier described **[unconfirmed]** | Since Sept 2026 it uses "shell tools to validate the code it reviews… running build commands, running tests, executing targeted scripts", behind a firewall ([changelog](https://github.blog/changelog/2026-09-11-auto-resolution-and-analysis-updates-in-copilot-code-review)) | "Silence is better than noise": 29% of reviews post nothing. Latency went up 16% in exchange for higher signal ([blog](https://github.blog/ai-and-ml/github-copilot/60-million-copilot-code-reviews-and-counting/)). Per-review cost is $0.25, $1.50 or $10 by level ([docs](https://docs.github.com/en/copilot/concepts/agents/code-review)) |
| **CodeRabbit** | "runs verification scripts on the review comments… generated in the sandbox… low value feedback is automatically filtered out" ([blog](https://www.coderabbit.ai/blog/context-engineering-ai-code-reviews)) | Yes, sandboxed scripts ([post](https://dev.to/coderabbitai/how-coderabbits-agentic-code-validation-helps-with-code-reviews-nak)) | No thresholds or precision published |
| **Greptile** | An LLM-as-judge severity filter (1–10, drop below 7) **failed**: "The LLMs judgment of its own output was nearly random" ([blog](https://www.greptile.com/blog/make-llms-shut-up)) | Not mentioned | What worked was a per-team embedding filter against downvoted comments, which took the address rate from 19% to 55+% (same). In v3, the agent "can challenge its own hypothesis more strongly" ([v3](https://www.greptile.com/blog/greptile-v3-agentic-code-review)) |
| **Graphite** | No primary engineering source found **[unconfirmed]** | No | Graphite tracks comment acceptance rate, with a "90%+ target" ([Braintrust case study](https://www.braintrust.dev/blog/graphite)). The "<3% false positive" claims come from pages that now return 404 **[unconfirmed]** |

## 2. What the industry does: security agents (where "validated finding" comes from)

- **Project Naptime (Google Project Zero).** Tasks are chosen so that solutions "can be verified automatically with absolute certainty". The team warns that free-text answers "can be susceptible to plausible but vague explanations of vulnerabilities". Success is binary: "either a crash occurs, or it doesn't" ([Project Zero 2024](https://projectzero.google/2024/06/project-naptime.html)).
- **Big Sleep (Google).** The SQLite bug showed up only because "debug assertions were enabled", which shows that the build configuration decides what you can reproduce ([Project Zero 2024](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)).
- **OpenAI Aardvark.** It will "attempt to trigger it in an isolated, sandboxed environment to confirm its exploitability". No precision figure is published ([OpenAI](https://openai.com/index/introducing-aardvark/)).
- **OpenAI Codex Security.** "Where possible, it pressure-tests findings in sandboxed validation environments". OpenAI reports more than 50% fewer false positives and 90% fewer findings with over-reported severity ([OpenAI](https://openai.com/index/codex-security-now-in-research-preview/)). For a failed validation, the FAQ says: "Inspect the attempted validation and any available logs". That means a failed validation is something to look into, not a dismissal ([FAQ](https://learn.chatgpt.com/docs/security/faq)).
- **DARPA AIxCC finals.**
  - "PoVs must reliably reproduce the crash… Rejected submissions will negatively impact the team score."
  - The accuracy multiplier AM = 1 − (1 − r)^4 scales the whole score, to discourage "brute-force or oracle approaches" ([AFC scoring guide v2.0](https://aicyberchallenge.com/wp-content/uploads/2025/06/AFC-Procedures-and-Scoring-Guide-Version-2_0-_20250606.pdf)).
  - Team Atlanta (1st place): "Our CRS can generate patches without PoVs, but we deliberately chose not to". Theori's 44.4% accuracy gave AM 0.9044, against 0.9999 for Team Atlanta ([Team Atlanta](https://team-atlanta.github.io/blog/post-afc)).
  - "Trail of Bits, Shellphish, and Team Atlanta never submitted patches without PoVs" ([Trail of Bits](https://blog.trailofbits.com/2025/08/07/aixcc-finals-tale-of-the-tape/)).
  - Theori fed failed agent PoV attempts to fuzzing as seeds instead of discarding them ([same](https://blog.trailofbits.com/2025/08/07/aixcc-finals-tale-of-the-tape/)).
- **Anthropic zero-days research.** "To ensure that Claude hadn't hallucinated bugs… validated every bug extensively before reporting it". The team focused on memory corruption "because they can be validated with relative ease", using crashes plus sanitizers ([Anthropic](https://www.anthropic.com/research/zero-days)).
- **Semgrep Assistant** triages by LLM, with no execution. It agreed with researchers on true positives 96% of the time, but on false positives only 41%. It is deliberately "more likely to suggest a developer fix a FP than ignore a TP". It "doesn't close findings"; hidden ones stay in a backlog ([Semgrep](https://semgrep.dev/blog/2025/building-an-appsec-ai-that-security-researchers-agree-with-96-of-the-time/)). This is the closest analogue to a read-only verifier: good at confirming, weak at refuting.
- **Snyk Agent Fix** validates *fixes*, not findings. It re-scans each candidate fix and "does not show a suggestion if the agentic loop cannot produce a fix that meets security and functional benchmarks" ([Snyk docs](https://docs.snyk.io/scan-with-snyk/snyk-code/manage-code-vulnerabilities/fix-code-vulnerabilities-automatically)). **[unconfirmed]**: I found no Snyk feature that validates findings by execution.
- **What happens without validation.** On curl, AI slop reached "about 20% of all submissions" and only "about 5%" of 2025 submissions were genuine ([Stenberg](https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/)). GitHub's bounty now requires "a working proof of concept", and says "If your report says 'this could lead to…' but doesn't show that it does, it's incomplete" ([GitHub](https://github.blog/security/vulnerability-research/raising-the-bar-quality-shared-responsibility-and-the-future-of-githubs-bug-bounty-program/)).

## 3. Academic evidence

**Static triage (step 1 of your protocol).** Context and path feasibility matter more than prompt wording.
- LLM4SA reached P 81% and R 95% over 9,547 static warnings by giving the LLM the related code snippets ([Wen et al., TKDD 2024](https://wcventure.github.io/pdf/TKDD2024_LLM4SA.pdf)).
- LLM4FPM uses precise code slices: F1 above 99% on Juliet, 86% accuracy on D2A, about $0.38 per warning ([Chen et al. 2024](https://arxiv.org/abs/2411.03079)).
- Path-feasibility reasoning "filters out 72% to 96% false positives" while missing 3 of 45 real bugs ([LLM4PFA, Du et al. 2025](https://arxiv.org/abs/2506.10322)).
- Tencent's industrial study: hybrid LLM plus static methods eliminate 94–98% of false positives "with high recall", at $0.001–$0.12 per alarm ([Du et al. 2026](https://arxiv.org/abs/2601.18844)).
- CWE-specific prompts beat one generic prompt ([ZeroFalse 2025](https://arxiv.org/abs/2510.02534)).
- VulnSAGE makes the LLM's facts cite program relations, which a checker then validates. It rejects 89 of 97 false alarms and keeps 85 of 90 real defects ([Chen et al. 2026](https://arxiv.org/abs/2610.23035)).

**Reproduction (step 2).**
- LIBRO reproduced 33% of Defects4J bugs from their reports ([Kang et al., ICSE 2023](https://arxiv.org/abs/2209.11515)).
- Google's agentic BRT: a plausible test "fails on the buggy version and passes on the fixed version". The agent produced one for 28% of bugs, and 86% of those were valid on manual inspection. Some invalid ones *modified existing tests* ([Cheng et al. 2025](https://arxiv.org/abs/2502.01821)).
- Otter discards tests that already fail on the old code. Its fail-to-pass rate is 31–37% ([Ahmed et al., ICML 2025](https://arxiv.org/abs/2502.05368)).
- Issue2Test requires the test to fail "specifically for the reason described in the issue", and reproduces 32.9% ([Nashid et al. 2025](https://arxiv.org/abs/2503.16320)).
- Using reproduction tests as a filter doubled SWE-Agent's precision ([SWT-Bench](https://arxiv.org/abs/2406.12952), already in the [companion note](adversarial-testing-with-ai.md)).

**Verifier bias.**
- **Framing:** in code review, an LLM-refined PR description that frames a vulnerable change as safe got past Claude Code and CodeRabbit in 32 of 33 CVEs ([Alexopoulos et al. 2026, ICSE 2027](https://arxiv.org/abs/2603.18740)). The same paper reports that "bug-free" framing cut true-positive rates by 16–94 points, while "buggy" framing barely raised false positives. It also reports that redacting the PR description restored detection in 16 of 17 cases. **[unconfirmed: these three figures come from the full text as relayed by a sub-agent; the abstract confirms only the 32/33 result.]**
- **Deference:** LLM auditors defer asymmetrically to tool evidence. False assurances lowered detection by up to 19 points, while true evidence added about 0.02 accuracy. Verifying claims one at a time recovered 12 points ([Liu & Gao 2026](https://arxiv.org/abs/2610.32876), preprint).
- **Sycophancy:** it is a general property of RLHF assistants ([Sharma et al. 2023](https://arxiv.org/abs/2310.13548)). When challenged with "are you sure?", models flip their answer 46% of the time ([Laban et al. 2023](https://arxiv.org/abs/2311.08596)).
- **Critics hallucinate bugs.** Human-plus-critic teams hallucinate less than critics alone ([CriticGPT, McAleese et al. 2024](https://arxiv.org/abs/2407.00215)). About 50% of LLM code-review comments contain hallucinations ([Liu et al. 2025](https://arxiv.org/abs/2508.08661); figure via the search summary **[unconfirmed]**).
- **Debate:** adversarial debate helps weak judges ([Khan et al. 2024](https://arxiv.org/abs/2402.06782)), but multi-agent debate does not reliably beat self-consistency or ensembling ([Smit et al. 2023](https://arxiv.org/abs/2311.17371)).
- **Self-preference and self-correction** are covered in the [companion note](adversarial-testing-with-ai.md#q1-how-adversarial-testing-differs-and-why-isolation-matters).

---

## 4. Recommended design choices for the verify step

### Where your protocol is strong
- **One verifier per finding, in its own context, run in parallel.** This matches every Anthropic design and Bugbot's validator (§1).
- **Two layers: a static check, then reproduction.** This combines the context-rich triage that gives large false-positive reductions in the literature (LLM4FPM, LLM4PFA) with the execution signal behind every high-precision security system (§2).
- **Running on PR and base.** This is the fail-to-pass rule from Otter and Google BRT applied in reverse. It also separates *regressions* from *pre-existing* bugs, which Anthropic's plugin excludes as false positives ([command](https://github.com/anthropics/claude-plugins-official/blob/main/plugins/code-review/commands/code-review.md)).
- **A three-way verdict with UNVERIFIED.** An explicit "not sure" answer reduces forced wrong calls ([VulnSage, Zibaeirad & Vieira 2025](https://arxiv.org/abs/2503.17885); figures via search summary **[unconfirmed]**).

### Where it is weak, and what to change (Rec)

1. **Define REFUTED narrowly. This is the biggest risk.** Reproduction fails 63–75% of the time even in the best systems (§3), and a verifier can "refute" a real bug by testing the wrong path.
   - **REFUTED** needs *positive counter-evidence* in the code: the cited line doesn't exist or doesn't say what the finding claims; a guard, validation step or type makes the failing state unreachable on *every* path to the cited line (name the file:line); or a framework guarantee holds, with a doc link or source line.
   - A passing test is **never enough on its own** to refute a finding. It counts only if the verifier also shows the test exercised the exact path the finding describes. For example, a probe or assertion shows the cited line ran with the claimed input.
   - Anything else that fails to confirm is **UNVERIFIED**.
   - This asymmetry is deliberate: wrongly dropping a Critical costs more than keeping a false one. Semgrep makes the same trade-off on purpose ([Semgrep](https://semgrep.dev/blog/2025/building-an-appsec-ai-that-security-researchers-agree-with-96-of-the-time/)).
2. **Define CONFIRMED strictly.** All of these must hold:
   - the test **fails on the PR head and passes on base**, or for a pre-existing bug, fails on both, labelled `pre-existing`;
   - it **fails for the stated reason**: the assertion message or exception matches the finding, not an import, fixture, timeout or environment error ([Issue2Test](https://arxiv.org/abs/2503.16320));
   - it goes through a public entry point, and the input is valid under the contract (see the [companion checklist](adversarial-testing-with-ai.md#confirmation-checklist-before-committing-a-failing-test-rec));
   - it fails the same way 3 times in a row.

   "Fails on PR" alone is weak: only 34% of failing tests were plausible in Google's study ([Cheng et al.](https://arxiv.org/abs/2502.01821)). A static argument with no test, however convincing, stays **UNVERIFIED (strong)** rather than CONFIRMED. Naptime warns about "plausible but vague explanations" ([Project Zero](https://projectzero.google/2024/06/project-naptime.html)).
3. **Brief the verifier with the claim only, not the case for it.**
   - **Pass:** file:line, the claimed failure mechanism stated as a falsifiable claim ("when X is null, `foo()` dereferences it at L42"), the claimed trigger, the severity, the base and head SHAs, and the spec reference.
   - **Withhold:** the reviewer's reasoning chain, its confidence, other findings, and the PR title and description or commit messages.
   - Framing in PR text measurably suppresses detection ([Alexopoulos et al.](https://arxiv.org/abs/2603.18740)), and false assurances outweigh true evidence ([Liu & Gao](https://arxiv.org/abs/2610.32876)).
   - Note that Anthropic's current plugin *does* give its validator the PR title and description. I'd deliberately differ here.
   - If intent is needed to judge whether behaviour is a bug, give the linked ticket's acceptance criteria, not the author's PR prose.
4. **Use a symmetric "test the claim" framing, not "confirm" or "refute".** A "confirm this bug" prompt invites sycophancy ([Sharma et al.](https://arxiv.org/abs/2310.13548)). A "refute this" prompt combined with dropping REFUTED findings invites over-refutation, which is the costly error.
   - Ask the verifier to first list what would have to be true for the claim to hold, then check each condition separately. Per-claim verification is what recovered accuracy in [Liu & Gao](https://arxiv.org/abs/2610.32876).
   - Then try both to trigger it and to find a guard.
   - Require evidence for each verdict: file:line quotes for static claims, and the exact command plus an output excerpt for tests.
5. **Handle UNVERIFIED by keeping it, labelled, without lowering its severity.**
   - Keep the finding at its severity with an `unverified` tag and the verifier's one-line reason, such as "no harness for the Kafka consumer" or "reached L42 but could not construct a null input".
   - In the verdict logic, treat an unverified Critical as blocking only when a human can act on it. Otherwise count it as "needs human" rather than as FAIL. This needs a decision in run-review.
   - Precedents: Semgrep never auto-closes ([Semgrep](https://semgrep.dev/blog/2025/building-an-appsec-ai-that-security-researchers-agree-with-96-of-the-time/)); Codex Security says to inspect failed validations ([FAQ](https://learn.chatgpt.com/docs/security/faq)); Anthropic's Action keeps a finding when its filter fails ([repo](https://github.com/anthropics/claude-code-security-review)).
   - **Also keep REFUTED findings in the report's Dismissed section**, with the counter-evidence, as Anthropic's Action does with `excluded_findings`. A wrong refutation can then be audited, and run-review's `--recheck` can bring it back.
6. **Classify reproduction feasibility before trying, to cap cost.** Have the verifier decide quickly, within a couple of turns: `reproducible-unit`, `reproducible-integration`, or `infeasible` (UI rendering, infrastructure or deploy config, real concurrency timing, external paid or unavailable services, data migrations against prod-like data).
   - For infeasible findings, skip step 2 and return CONFIRMED-static or UNVERIFIED from step 1 only.
   - For concurrency, a deterministic interleaving (barrier or latch) counts as reproduction. A sleep-based race does not.
   - Fault injection at a mock boundary is acceptable for external services, but the report must say "reproduced against a stub".
7. **Sandbox it and allow no source edits.**
   - Run the verifier in a throwaway worktree, one per finding or one per branch reused read-only, so tests on head and base don't fight over the checkout.
   - It may add one new test file. It may not edit source, existing tests or config. Google's invalid BRTs included ones that modified existing tests ([Cheng et al.](https://arxiv.org/abs/2502.01821)).
   - Use no network beyond dependency install, and discard the worktree afterwards. Return the test file contents in the report so a human can re-run it.
   - This matches the "tools in jail" and firewall designs ([CodeRabbit](https://dev.to/coderabbitai/how-coderabbits-agentic-code-validation-helps-with-code-reviews-nak), [Copilot](https://github.blog/changelog/2026-09-11-auto-resolution-and-analysis-updates-in-copilot-code-review)).
8. **Guard against fabricated test runs.** The orchestrator, not the verifier, should re-run the claimed test command on head and base and check the exit codes and failure message before accepting CONFIRMED. This is cheap: it runs a single test. AIxCC re-runs every PoV on organiser infrastructure for the same reason ([AFC guide §3.2.3](https://aicyberchallenge.com/wp-content/uploads/2025/06/AFC-Procedures-and-Scoring-Guide-Version-2_0-_20250606.pdf)). Never accept "I ran it and it failed" without the orchestrator's own run.
9. **Budget, timeouts and parallelism.**
   - Give each verifier a turn or token cap and a wall-clock cap, for example 10 to 15 minutes, in line with ultrareview's 5–15 minutes per review ([docs](https://code.claude.com/docs/en/ultrareview)). Also cap the number of concurrent verifiers.
   - On timeout, return UNVERIFIED (fail open), not a dropped finding.
   - Verify only High and Critical findings, as you planned. Cost grows with the number of findings ([Anthropic costs](https://code.claude.com/docs/en/code-review-costs)), and verifying cheap Lows dominates spend.
   - Deduplicate findings that point at the same location and mechanism *before* spawning verifiers. Bugbot deduplicates, and so does Buttercup ([Bugbot](https://cursor.com/blog/building-bugbot), [Trail of Bits](https://blog.trailofbits.com/2025/08/08/buttercup-is-now-open-source/)).
   - Build or install once per branch and share it across verifiers.
10. **Use a stronger or different model for the verifier where you can.** Anthropic's current plugin uses Opus for bug validation. Correlated errors across same-family models are covered in the [companion note](adversarial-testing-with-ai.md). Don't expect a second LLM opinion alone to be reliable, though: Greptile's judge was "nearly random" ([Greptile](https://www.greptile.com/blog/make-llms-shut-up)). Evidence carries the weight, not the model.
11. **Don't add numeric confidence scores.** Anthropic moved from score ≥ 80 to binary validation, and Greptile's self-scoring failed. Your evidence-tiered three-way verdict is the better design. If you need ranking, rank by verdict tier first (CONFIRMED-test, then CONFIRMED-static or UNVERIFIED-strong, then UNVERIFIED), then by severity.
12. **Measure the verifier itself.** Log every verdict with its evidence. Periodically sample REFUTED findings for human audit, since that is the costly error. Track the *refuted-then-real* rate, the CONFIRMED precision, and the share of UNVERIFIED. If UNVERIFIED goes above about 60%, the harness or briefs need work. The Tencent study and LLM4SA report both precision and recall, and that is the standard to aim for ([Du et al.](https://arxiv.org/abs/2601.18844)).

### Suggested verdict schema (Rec)

```
verdict: CONFIRMED | REFUTED | UNVERIFIED
basis:   test | static
scope:   regression | pre-existing | n/a      # from the head vs base runs
evidence:
  static: [<file:line> "<quoted line>" — <what it shows>]
  test:   {path, command, head: {exit, failure_excerpt}, base: {exit, excerpt}, runs: 3}
reason:  <one line>; for REFUTED: the guard or guarantee with its file:line or doc link
infeasible_because: <only if reproduction was skipped>
```

---

## 5. Known failure modes and mitigations

| Failure mode | Evidence | Mitigation (Rec) |
|---|---|---|
| Verifier rubber-stamps the reviewer's claim | Sycophancy ([Sharma](https://arxiv.org/abs/2310.13548)); deference to supplied evidence ([Liu & Gao](https://arxiv.org/abs/2610.32876)) | Claim-only brief; per-condition checks; CONFIRMED needs an orchestrator-checked test, otherwise it is static-tier |
| Verifier refutes a real bug by testing the wrong path | Only 34% of "failing" BRTs were plausible, so tests often exercise something else ([Cheng et al.](https://arxiv.org/abs/2502.01821)). Big Sleep's bug appeared only with debug assertions on ([Project Zero](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html)) | A passing test cannot refute without proof the path was hit. REFUTED needs a cited guard. Keep REFUTED findings auditable |
| Framing in PR text suppresses detection | [Alexopoulos et al.](https://arxiv.org/abs/2603.18740) | Withhold the PR description and commit messages; pass acceptance criteria instead |
| Fabricated or misreported test runs | No primary source quantifies this for code-review verifiers **[unconfirmed]**. Analogous: curl's AI reports ([Stenberg](https://daniel.haxx.se/blog/2025/07/14/death-by-a-thousand-slops/)) | The orchestrator re-runs the command on both SHAs (AIxCC-style) |
| Test passes or fails for the wrong reason (environment, import, fixture) | [Issue2Test](https://arxiv.org/abs/2503.16320); environment failures in [Big Sleep](https://projectzero.google/2024/10/from-naptime-to-big-sleep.html) | Match the failure message to the claim; base run as the control; a red baseline on base means UNVERIFIED |
| Verifier edits source or existing tests to "prove" its point | [Cheng et al.](https://arxiv.org/abs/2502.01821) | Allow only new test files; the orchestrator checks the diff of the worktree |
| Blunt exclusion rules drop real bugs | The security-review Action's regex filters drop by keyword ([repo](https://github.com/anthropics/claude-code-security-review)) | Prefer a cited counter-evidence rule over keyword exclusions |
| Cost and latency blow-up | Cost grows with the number of findings ([Anthropic](https://code.claude.com/docs/en/code-review-costs)); 10+ minute validations on nginx ([Team Atlanta](https://team-atlanta.github.io/blog/post-afc)) | Verify only High and Critical; deduplicate first; feasibility triage; per-verifier caps; shared build |
| A self-scoring judge adds noise and latency | [Greptile](https://www.greptile.com/blog/make-llms-shut-up) | Evidence-tiered verdicts, not scores |

---

## 6. Open questions

1. **What does an unverified Critical do to the run-review verdict:** FAIL, BLOCKED, or a new "needs human" state? The literature gives no answer. Every vendor surveyed either posts comments (advisory) or gates on verified findings only.
2. **Should the static tier alone ever be enough to CONFIRM?** Anthropic's managed Code Review is static-only and claims under 1% incorrect ([blog](https://claude.com/blog/code-review)). Security systems insist on a PoC. A middle option is CONFIRMED-static for findings whose claim is fully local, such as an undefined variable or a wrong operator.
3. **Should the verifier see the linked ticket?** Intent helps it judge whether behaviour is a bug, but ticket text can also frame the change. How large is the framing effect from tickets compared with PR descriptions? This is untested.
4. **One verifier per finding, or one per file or cluster?** Clustering saves builds and context reads, but brings back cross-finding anchoring. No primary data either way.
5. **Model diversity:** is an Opus verifier for Opus reviewers good enough, or is a different model family worth its operational cost? See correlated errors in the [companion note](adversarial-testing-with-ai.md).
6. **Pre-existing bugs that reproduce on both branches:** report them separately or drop them? Anthropic's plugin drops pre-existing issues; run-review currently labels them `Pre-existing`.
7. **Should the verifier's test be committed as a regression test?** It could be committed when CONFIRMED, as the companion note's strict-xfail approach does. Or it could stay a throwaway artifact so the review stays read-only.
8. **[unconfirmed]** How ultrareview, Copilot's shell-tool validation and CodeRabbit's sandbox scripts actually decide confirmed or not. None of them publishes the protocol, so treat them as existence proofs, not designs.
