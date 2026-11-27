# Order exports

## Problem Statement

Account admins who want a CSV of their orders have to ask support, and a support agent runs the
SQL by hand and emails the file. That happens about 15 times a week.

## Solution

Self-serve exports. An admin picks a date range in the dashboard, the export runs in the
background, and the finished file appears in an Exports list where they download it.

## User Stories

1. As an account admin, I want to export my orders for a date range, so that I can do my accounting without waiting on support.
2. As an account admin, I want to see when my export is ready, so that I know when to come back.
3. As a support agent, I want to start an export on behalf of an account, so that I can help an admin who cannot do it themselves.

## Implementation Decisions

- An export is a background job behind a 202 API.
- Jobs run on pg-boss, which already runs the email jobs.
- Files are stored in S3 and downloaded through a signed URL created at click time.
- An account runs one export at a time.

## Testing Decisions

Test through the HTTP API against a real Postgres and LocalStack for S3.

## Out of Scope

- Scheduled exports.
- Formats other than CSV.
