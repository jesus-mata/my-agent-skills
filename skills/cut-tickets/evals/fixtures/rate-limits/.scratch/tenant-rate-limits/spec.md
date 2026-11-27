# Tenant rate limits

Status: spec

**Source:** [Tenant rate limits design doc](../../docs/design/tenant-rate-limits.md) · **Date:** 2026-11-20 · **Issue:** `.scratch/tenant-rate-limits/spec.md`

## Problem statement

Any tenant of the public API can take it down for everyone. Last month one tenant's sync script
sent 40,000 requests in ten minutes and the API was unavailable to every tenant for 25 minutes.
A tenant developer has no way to tell how close their client is to causing that, and a support
agent has no way to give one tenant more room than another.

## Solution

Requests are limited per tenant. A tenant that goes over its budget gets a `429` that says when to
retry, and every other response tells the client how much headroom is left. A support agent can
raise one tenant's per-minute rate from the back office.

## User stories

- **US-1**: As a tenant developer, I want to know when my client is near or over the limit, so that it can back off.
- **US-2**: As any other tenant, I want the API to stay available when one tenant misbehaves, so that my integration keeps working.
- **US-3**: As a support agent, I want to raise one tenant's limit, so that a customer with a real need is not blocked.

## Acceptance criteria

- [ ] **AC-1** (US-2): Given a tenant with two API keys and no override, when requests from both keys together use up its budget, then the next request is rejected whichever key sends it.
- [ ] **AC-2** (US-1): Given a tenant whose bucket is empty, when it sends a request, then the response is `429` with a `Retry-After` header giving the seconds until a token is available.
- [ ] **AC-3** (US-1): Given a tenant under its limit, when it sends a request, then the response carries `RateLimit-Limit` with its per-minute rate and `RateLimit-Remaining` with the tokens left in its bucket.
- [ ] **AC-4** (US-2): Given a tenant with no override, when it sends requests, then its bucket holds at most 100 tokens and refills at 600 tokens per minute.
- [ ] **AC-5** (US-3): Given a tenant whose override is set to N, when it sends requests, then its bucket
  refills at N tokens per minute, still holds at most 100 tokens, and `RateLimit-Limit` reports N.
- [ ] **AC-6** (US-3): Given a support agent signed in to the back office, when they set or clear a tenant's rate override, then the tenant's next request is limited at the new rate.
- [ ] **AC-7** (US-2): Given tenant A with an empty bucket, when tenant B sends a request, then tenant B is served as if tenant A were idle.

## Non-functional requirements

None.

## Implementation decisions

- **D-1**: Limits apply per tenant, across all of its API keys. (design doc D1)
- **D-2**: The limiter is middleware in the application, running after the tenant is resolved. (design doc D2)
- **D-3**: Counters live in the existing Redis, as one token bucket per tenant. (design doc D3)
- **D-4**: A limited client gets `429` with `Retry-After`; every other response carries `RateLimit-Limit` and `RateLimit-Remaining`. The header names are a public contract once shipped. (design doc D4)
- **D-5**: A tenant's per-minute rate can be overridden by a nullable column on the tenants table, edited from the back office. It sets the rate only; the burst of 100 is the same for every tenant. (design doc D5)
- **D-6**: The default is 600 requests per minute with a burst of 100, held as one configuration value each. (design doc S1)

## Testing decisions

| Seam | Exercises | New or existing |
| --- | --- | --- |
| The HTTP API, through the test client against the Redis of docker-compose, with the bucket's clock injected | AC-1 to AC-7 | existing |

**Prior art:** the session tests, which run against a real Redis and inject a clock, and the orders tests, which call the API as a seeded tenant.

## Gate

```sh
make lint
make test
```

## Constraints

- Back office routes are not rate limited: they carry no tenant.
- The limiter must not add a second Redis connection pool.

## Rollout and migration

The override column is nullable with no default, so the migration can deploy before the code that
reads it. Rolling back the code leaves the column unused.

## Out of scope

- Per-endpoint limits: not needed to stop one tenant from taking the API down.
- Charging for overage: a billing question with its own design.

## Assumptions and dependencies

- Redis is already deployed for sessions and has headroom for one small key per tenant.

## Open questions

- **Q-1**: What does the limiter do when Redis is unavailable? Can wait because Redis has had no outage in production, and the answer does not change any criterion above.

## References

- Tenant rate limits design doc (Accepted 2026-11-12)
