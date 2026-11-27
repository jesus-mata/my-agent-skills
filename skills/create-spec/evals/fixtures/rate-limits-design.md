# Tenant rate limits

**Status:** Accepted · **Author:** Dana Ruiz · **Date:** 2026-11-12 · **Reviewers:** Marta (platform) · **Decide by:** 2026-11-20

## 1. Summary

Any tenant of the public REST API can take it down for everyone. Last month one tenant's sync
script sent 40,000 requests in ten minutes and the API was unavailable for 25 minutes. There is no
rate limiting today.

We will limit requests per tenant in the application, with token buckets kept in Redis. A
limited client gets a `429` that tells it when to retry, and every response tells it how much
headroom it has left.

## 2. Decisions needed

None. Every decision in this doc is settled.

## 3. Context

The API is Python (FastAPI) on Postgres, with Redis already used for sessions, and runs as four
instances behind AWS API Gateway. Tenants create any number of API keys. The gateway sees only
the API key; the tenant is resolved from the key inside the application.

## 4. Goals and non-goals

**Goals**

- No single tenant can make the API unavailable to other tenants.
- A well-behaved client can tell from responses alone when it is near or over its limit.

**Non-goals**

- Per-endpoint limits: not needed to stop one tenant from taking the API down.
- Charging for overage: a billing question with its own design.

## 5. Proposed design

**Figure 1. System context: where a request is limited**

```mermaid
flowchart LR
  client([Tenant client]) -->|request with API key| gw[API Gateway]
  gw -->|forwards| app[API instances]
  app -->|take a token for the tenant| redis[(Redis)]
  app -->|429 or response with RateLimit headers| client
```

A request reaches an instance, which resolves the tenant from the API key (D1) and takes a token
from that tenant's bucket in Redis (D2, D3). With a token, the request proceeds and the response
carries `RateLimit-Limit` and `RateLimit-Remaining`. Without one, the client gets `429` with
`Retry-After` (D4). The bucket refills at the tenant's per-minute rate: its override if one is
set, otherwise the default (S1, D5). The burst size is the same for every tenant.

## 6. Decisions

<a id="d1"></a>
### D1. Limits apply per tenant, across all of its API keys

**Status:** Decided · **Reversibility:** hard · **Depends on:** none

A tenant can mint keys freely, so a limit per key is bypassed by creating more keys. We chose
one budget per tenant, shared by all its keys.

<a id="d2"></a>
### D2. The limiter is middleware in the application

**Status:** Decided · **Reversibility:** hard · **Depends on:** D1

API Gateway usage plans see only the key, not the tenant, and would need one plan per tenant
managed outside our deploys. The limiter runs as FastAPI middleware after the tenant is resolved.

<a id="d3"></a>
### D3. Counters live in the existing Redis, as token buckets

**Status:** Decided · **Reversibility:** easy · **Depends on:** D2

In-memory counters on four instances would let a tenant through at four times the limit. A fixed
window either blocks the short bursts clients send when paging or allows double the limit across
a window boundary. We chose token buckets in the Redis we already run.

<a id="d4"></a>
### D4. A limited client gets 429 with Retry-After, and every response carries RateLimit headers

**Status:** Decided · **Reversibility:** hard · **Depends on:** none

Clients back off without guessing, and the headers on normal responses let them slow down before
they hit the limit. `RateLimit-Limit` carries the tenant's per-minute rate, and
`RateLimit-Remaining` the tokens left in its bucket. This is a public contract once shipped.

<a id="d5"></a>
### D5. A tenant's per-minute rate can be overridden by a nullable column on the tenants table

**Status:** Decided · **Reversibility:** easy · **Depends on:** D1

We weighed putting the number in the billing plan config, in case enterprise contracts promise
specific limits. Marta confirmed plans will not model limits this year. The column, edited from
the admin back office, is the smallest thing that lets support raise one customer's limit. It sets the per-minute
rate only; the burst of 100 stays the same for every tenant.

## 7. Who it serves

- **Tenant developer** needs to know when they are near or over the limit, so that their client
  can back off.
- **Every other tenant** needs the API to stay available when one tenant misbehaves.
- **Support agent** needs to raise one tenant's limit, so that a customer with a real need is not
  blocked.

## 8. Testing approach

Test at the HTTP API seam with the existing FastAPI test client and a real Redis from
docker-compose, as the session tests already do. Time is controlled by injecting the bucket's
clock.

## 9. Risks and unknowns

- **Redis unavailable**: what the limiter does when Redis is down was not decided.

## 10. Smaller decisions

| # | Decision | Why |
| --- | --- | --- |
| S1 | Default limit 600 requests per minute per tenant, burst 100 | About five times the busiest legitimate peak; one config value |

## 11. References

- Spike: none.
