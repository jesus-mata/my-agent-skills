# Order exports

**Status:** In review · **Author:** Dana Ruiz · **Date:** 2026-11-10 · **Reviewers:** Ana (platform), Luis (support) · **Decide by:** 2026-11-24

## 1. Summary

Account admins who want a CSV of their orders have to ask support, and a support agent runs the
SQL by hand and emails the file. That happens about 15 times a week and takes around 20 minutes
each time.

We propose self-serve exports. An admin picks a date range in the dashboard, the export runs in
the background, and the finished file appears in an Exports list where they download it.
Support agents can start an export on behalf of an account.

## 2. Decisions needed

| Decision | Status | What is needed | From |
| --- | --- | --- | --- |
| [D1. An export is a background job behind a 202 API](#d1) | Proposed | Sign-off on the API contract | Ana |
| [D2. Export jobs run on pg-boss](#d2) | Proposed | Sign-off that pg-boss can take a job that runs for minutes | Ana |
| [D4. The file is downloaded from the dashboard, never from an emailed link](#d4) | Proposed | Sign-off that this works for the admins support talks to | Luis |
| [D6. How long do we keep an export file?](#d6) | Open | Whether 7 days matches how admins come back for files | Luis |

## 3. Context

The Orders API is multi-tenant by account, and the largest accounts hold 4 million orders. There
is no export feature. The load balancer cuts any request at 60 seconds, and an export of a large
account takes several minutes. A spike showed that a 1 GB CSV can be streamed from a Postgres
cursor to S3 with memory flat at about 90 MB.

## 4. Goals and non-goals

**Goals**

- An account admin gets a CSV of their orders without contacting support.
- An export of the largest account completes without affecting other requests.

**Non-goals**

- Scheduled or recurring exports. Nobody has asked, and it needs its own design for failures.
- Formats other than CSV, and exports of anything other than orders.

## 5. Proposed design

**Figure 1. System context: who starts an export and where the file goes**

```mermaid
flowchart LR
  admin([Account admin]) -->|starts export, downloads file| api[Orders API]
  agent([Support agent]) -->|starts export for an account| api
  api -->|enqueues export job| boss[(pg-boss in Postgres)]
  boss -->|hands job to| worker[Export worker]
  worker -->|streams CSV| s3[(S3 bucket)]
  api -->|signs download URL| s3
```

The admin posts a date range and the API answers `202` with an export id (D1). The API enqueues
a job on pg-boss (D2), and a worker reads the orders through a cursor and streams the CSV to S3
(D3). pg-boss's singleton key keeps a second export for the same account from starting (D5).
When the job finishes, the export shows as ready in the dashboard's Exports list, and the admin
downloads it through a signed URL created at click time (D4).

## 6. Decisions

<a id="d1"></a>
### D1. An export is a background job behind a 202 API

**Status:** Proposed · **Reversibility:** hard · **Depends on:** none

The load balancer cuts requests at 60 seconds, and the largest accounts take several minutes to
export.

We considered streaming the CSV in the HTTP response, which needs no storage and no job, but a
dropped connection means starting over and there is nothing to hand to a support agent
afterwards.

We chose a background job: the API answers `202 Accepted` with an export id, and a status
endpoint reports progress.

We accept a second endpoint and a stored file to manage, and that clients must poll.

**Needed:** sign-off on the API contract from Ana.

<a id="d2"></a>
### D2. Export jobs run on pg-boss

**Status:** Proposed · **Reversibility:** hard · **Depends on:** D1

The job needs retries and has to survive a deploy.

We considered SQS with a dedicated worker, which scales further but is new infrastructure for
about 15 jobs a week.

We chose pg-boss, which already runs the email jobs and is operated and monitored today.

We accept that long export jobs share a queue with the email jobs.

**Needed:** sign-off from Ana that pg-boss can take a job that runs for minutes.

<a id="d3"></a>
### D3. Export files are stored in S3

**Status:** Decided · **Reversibility:** easy · **Depends on:** D1

A finished export can be 1 GB and has to be readable from any of the three API instances.

We considered the API server's local disk, which does not survive a deploy and is not shared
between instances, and a `bytea` column in Postgres, which would bloat the primary.

We chose S3, written as a streaming multipart upload. The spike showed memory stays flat.

We accept a new bucket to own, with its own access policy.

<a id="d4"></a>
### D4. The file is downloaded from the dashboard, never from an emailed link

**Status:** Proposed · **Reversibility:** hard · **Depends on:** D3

The file holds customer names, emails and addresses.

We considered emailing a signed link when the export finishes, which saves the admin a visit,
but emailed links get forwarded and the link would open the file for whoever holds it.

We chose an Exports list in the dashboard, behind login. The email only says the export is
ready and links to that page. The signed S3 URL is created at click time and lasts 15 minutes.

We accept more UI to build, and one more step for the admin.

**Needed:** sign-off from Luis that this works for the admins support talks to.

<a id="d5"></a>
### D5. An account runs one export at a time, enforced by pg-boss's singleton key

**Status:** Decided · **Reversibility:** easy · **Depends on:** D2

One export of a large account holds a long-running cursor on the primary.

We considered queueing a second request, which hides the wait from the admin and lets one
account stack up work.

We chose to refuse a second export while one is running. pg-boss's singleton key, set to the
account id, enforces it without any locking code of our own.

We accept that an admin who wants two ranges has to wait for the first.

<a id="d6"></a>
### D6. How long do we keep an export file?

**Status:** Open · **Reversibility:** easy · **Depends on:** D3

Files hold personal data, so they should not live forever, but an admin may start an export and
come back for it days later.

Keeping files for 24 hours limits exposure most and will catch out anyone who starts an export
on a Friday. Keeping them for 7 days covers a weekend and a busy week. Keeping them for 30 days
covers almost everyone and holds personal data in a bucket for a month.

We lean towards 7 days, deleted by a lifecycle rule on the bucket.

**Needed:** from Luis, whether 7 days matches how admins come back for files.

## 7. Who it serves

- **Account admin** needs to export their orders for a date range, so that they can do their
  accounting without waiting on support.
- **Support agent** needs to start an export on behalf of an account, so that they can help an
  admin who cannot do it themselves.

## 8. Testing approach

The feature is tested through the HTTP API against a real Postgres and LocalStack for S3. The
existing integration tests for the email jobs, which already boot pg-boss in the test harness,
are the prior art. The CSV writer gets no separate unit tests.

## 9. Risks and unknowns

- **Cursor lifetime on the primary**: a multi-minute cursor may hold back vacuum. The required
  date range of at most 12 months limits it.

## 10. Smaller decisions

| # | Decision | Why |
| --- | --- | --- |
| S1 | CSV only, UTF-8 with a header row | Every request support received asked for CSV. |
| S2 | A date range of at most 12 months is required, for admins and support agents alike | It bounds the file size and covers yearly accounting. |

## 11. References

- Spike: `docs/spikes/2026-11-03-stream-exports/report.md`
