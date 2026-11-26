# Grilling transcript: order exports

Project: the Orders API (Node, Express, Postgres, deployed on AWS, multi-tenant by account).

Account admins ask support for a CSV of their orders. Support agents run the SQL by hand and
email the file, about 15 requests a week, each taking around 20 minutes. The largest accounts
have 4 million orders.

A spike (`docs/spikes/2026-11-03-stream-exports/report.md`) showed that a 1 GB CSV can be
streamed from a Postgres cursor straight to S3 as a multipart upload, with the process memory
flat at about 90 MB.

## Round 1

❓ **Q1** - **Who can start an export**: Should account admins start exports themselves from the
dashboard, and support agents start one on behalf of an account from the back office?

➡️ Yes. Self-serve removes the weekly support load, and support still needs a way in for admins
who can't or won't do it themselves.

❓ **Q2** - **Synchronous or background**: Should an export run as a background job, with the API
answering `202 Accepted` and an export id, and a status endpoint to poll? The alternative is to
stream the CSV in the HTTP response.

➡️ Yes, background. The load balancer cuts requests at 60 seconds and the largest accounts take
several minutes. Streaming in the response is simpler and needs no storage, but a dropped
connection means starting over, and there is nothing to hand to a support agent afterwards.

❓ **Q3** - **Where the file lives**: Should the finished file be stored in S3, written as a
streaming multipart upload? The alternatives are the API server's local disk, or a `bytea`
column in Postgres.

➡️ Yes, S3. The spike proved the streaming upload with flat memory. Local disk does not survive
a deploy and is not shared between the three API instances. Postgres would bloat the primary
with files of up to 1 GB.

**Human:** 1. yes. 2. yes, background. 3. yes.

## Round 2

❓ **Q4** - **Which job queue**: Should the export job run on pg-boss, which already runs the
email jobs? The alternative is adding SQS with a dedicated worker.

➡️ Yes, pg-boss. It is already operated and monitored, and it gives retries for free. SQS would
scale further but is a new piece of infrastructure for about 15 jobs a week.

❓ **Q5** - **How the admin gets the file**: Should we email the admin a signed download link
when the export finishes? The alternative is an "Exports" list in the dashboard where they
download it.

➡️ Email the link. The admin doesn't have to come back and check, and it is the least UI to
build.

❓ **Q6** - **Format**: CSV only, UTF-8 with a header row?

➡️ Yes. Every request support has received asked for CSV; nobody has asked for anything else.

**Human:** 4. yes. 5. No. The file has customer names, emails and addresses, and emailed links
get forwarded. Put the download in the dashboard, behind login, in an Exports list. Send an
email that says "your export is ready" with a link to the dashboard page, not to the file.
6. yes.

## Round 3

❓ **Q7** - **Download link and retention**: Given the download is behind login, should the
dashboard ask the API for a signed S3 URL at click time, valid for 15 minutes, and should the
file be deleted 7 days after it was created?

➡️ Yes. A short-lived URL created on click means a leaked URL is useless within minutes. Seven
days covers "I started it Friday and came back Monday"; a lifecycle rule on the bucket does the
deleting, so there is no cleanup job to write.

❓ **Q8** - **Concurrency**: Should an account be limited to one running export at a time, with a
second request refused with a clear message while one is running? The alternative is queueing
them.

➡️ Yes, refuse. One export of a large account already holds a long-running cursor on the
primary. Queueing hides the wait from the admin and lets one account stack up work.

❓ **Q9** - **What gets exported**: Should the admin have to pick a date range of at most 12
months, exporting every order column the dashboard's order table shows?

➡️ Yes. A required range bounds the file size and the cursor's lifetime. Twelve months covers
the yearly accounting use that most requests are for.

**Human:** 7. yes. 8. yes. 9. yes, and support agents get the same 12-month limit, no special
case.

## Round 4

❓ **Q10** - **Testing**: Should the feature be tested through the HTTP API, against a real
Postgres and LocalStack for S3, following the existing integration tests for the email jobs
(which already boot pg-boss in the test harness)? No separate unit tests for the CSV writer.

➡️ Yes. The risk is in the pieces working together: the cursor, the multipart upload and the
job lifecycle. The HTTP API is the one seam that exercises all of it.

❓ **Q11** - **Out of scope**: Should we leave out scheduled or recurring exports, formats other
than CSV, and exports of anything other than orders (invoices, customers)?

➡️ Yes. Each is a plausible follow-up, and none is needed to remove the support load.

**Human:** 10. yes. 11. yes. That's everything, we're aligned.
