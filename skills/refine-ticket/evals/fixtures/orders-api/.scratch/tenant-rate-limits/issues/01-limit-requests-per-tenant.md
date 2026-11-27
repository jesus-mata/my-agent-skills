# 01: Limit requests per tenant

Status: needs-info

## Parent

Spec: `.scratch/tenant-rate-limits/spec.md` Tenant rate limits
Cut 2026-11-21 at base commit `0000000`. This ticket sets the scope. The spec is background.

## What to build

One tenant can no longer make the API unavailable to the others. Today nothing limits how many
requests a tenant sends. After this ticket, each tenant has one budget shared by all of its API
keys, and a request over budget is answered with a 429 that says when to retry.

## Acceptance criteria

- [ ] **AC-1** (US-2): Given a tenant with two API keys and no override, when requests from both keys together use up its budget, then the next request is rejected whichever key sends it.
- [ ] **AC-2** (US-1): Given a tenant whose bucket is empty, when it sends a request, then the response is `429` with a `Retry-After` header giving the seconds until a token is available.
- [ ] **AC-4** (US-2): Given a tenant with no override, when it sends requests, then its bucket holds at most 100 tokens and refills at 600 tokens per minute.
- [ ] **AC-7** (US-2): Given tenant A with an empty bucket, when tenant B sends a request, then tenant B is served as if tenant A were idle.

## Decisions and constraints

- **D-1**: Limits apply per tenant, across all of its API keys.
- **D-2**: The limiter is middleware in the application, running after the tenant is resolved.
- **D-3**: Counters live in the existing Redis, as one token bucket per tenant.
- **D-6**: The default is 600 requests per minute with a burst of 100, held as one configuration value each.
- **Constraint**: back office routes are not rate limited, and the limiter reuses the existing Redis connection pool (spec Constraints).

## Code pointers

Checked at `0000000`. Search by symbol name if a file has moved, and search before concluding
that something does not exist.

- **Change**: `create_app` in `api/main.py`: where middleware is registered
- **Follow**: `TenantResolverMiddleware` in `api/middleware/tenant.py`: the shape of a middleware here
- **Follow**: `SessionStore` in `api/sessions/store.py`: Redis access with an injected clock

## Verification

- **Seam**: the HTTP API, through the test client against the Redis of docker-compose
- **Entry point**: `GET /orders` with a valid `X-API-Key`
- **Prior art**: `test_session_is_valid_until_its_ttl` in `tests/test_sessions.py`
- **Gate**:

  ```sh
  make lint
  make test
  ```

## Out of scope

- AC-3 (rate headers), AC-5 and AC-6 (per-tenant override): other tickets of this spec.

## Open questions

- **Q-1**: What does the limiter do when Redis is unavailable? The limiter's error path waits on the answer.

## Blocked by

None (can start immediately)
