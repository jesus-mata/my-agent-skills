# Review feedback on the order exports design doc

Collected by Dana from the review thread, 2026-11-20.

## Ana (platform)

- D1: the 202 plus status endpoint contract is fine. Approved.
- D2: please don't put new job types on pg-boss. We are moving off it next quarter because its
  polling load on the primary is already a problem, and a job that runs for minutes makes it
  worse. Use SQS with a worker; we already have the Terraform module for it.

## Luis (support)

- D4: dashboard download is good, that's what admins expect. Approved.
- D6: what happens when an admin comes back after two weeks and the file is gone? Do they see
  something, or does it just vanish?
- One more thing that isn't in the doc: when a support agent starts an export for an account,
  can the account's admin see that it was us and not them? We get asked "who did this" a lot.

## Dana (author)

- Agreed with Ana on D2. We switch to SQS.
