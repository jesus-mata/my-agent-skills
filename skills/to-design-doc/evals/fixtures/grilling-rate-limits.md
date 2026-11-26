# Grilling transcript: tenant rate limits

Project: a public REST API (Python, FastAPI, Postgres, Redis for sessions, four instances behind
AWS API Gateway). Customers are tenants; each tenant can create any number of API keys.

Last month one tenant's sync script sent 40,000 requests in ten minutes and the API was
unavailable to everyone for 25 minutes. There is no rate limiting today.

## Round 1

❓ **Q1** - **What is limited**: Should the limit apply per tenant, counting all of that tenant's
API keys together? The alternative is per API key.

➡️ Yes, per tenant. A tenant can mint keys freely, so a per-key limit is bypassed by creating
more keys.

❓ **Q2** - **Where the limiter runs**: Should it run as middleware in the application? The
alternative is API Gateway usage plans.

➡️ Yes, in the application. The gateway only sees the API key, and the tenant is resolved from
the key inside the app. Usage plans would also need one plan per tenant, managed outside our
deploys.

**Human:** 1. yes. 2. yes.

## Round 2

❓ **Q3** - **Where the counters live**: Should the counters be kept in the Redis we already run
for sessions? The alternative is in memory in each instance.

➡️ Yes, Redis. With four instances, in-memory counters would let a tenant through at four times
the limit, and the number would change every time we scale.

❓ **Q4** - **Algorithm**: Token bucket, rather than a fixed window per minute?

➡️ Yes, token bucket. Legitimate clients send short bursts when they page through results. A
fixed window either blocks those bursts or allows double the limit across a window boundary.

❓ **Q5** - **What a limited client sees**: `429 Too Many Requests` with a `Retry-After` header,
plus `RateLimit-Limit` and `RateLimit-Remaining` on every response?

➡️ Yes. Well-behaved clients can back off without guessing, and the headers on normal responses
let them slow down before they hit the limit.

**Human:** 3. yes. 4. yes. 5. yes.

## Round 3

❓ **Q6** - **Default limit**: 600 requests per minute per tenant, with a burst of 100?

➡️ Yes. It is about five times the busiest legitimate tenant's peak last month, and it is one
config value.

❓ **Q7** - **Per-tenant overrides**: Should a tenant's limit be overridable through a nullable
column on the tenants table, edited from the admin back office?

➡️ Yes. It is the smallest thing that lets support raise a limit for one customer.

❓ **Q8** - **Out of scope**: Should we leave out per-endpoint limits and charging for overage?

➡️ Yes. Neither is needed to stop one tenant from taking the API down.

**Human:** 6. yes, fine for now, it's easy to change. 7. I'm not sure. Enterprise contracts
might promise specific limits, and then the number belongs in the billing plan config, not in a
column support can edit. I need to ask Marta on the platform team how plans are going to model
this. Leave it open. 8. yes.

I have to stop here for today. Write up what we have.
