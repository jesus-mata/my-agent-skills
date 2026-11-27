# 01: PATCH /admin/tenants returns 500 on partial update

Status: needs-triage

Found by the automated reviewer on the admin panel PR.

## Problem

`update_tenant` (api/admin/tenants.py:17-27) loops over the request body and calls `setattr` for
every field of `TenantUpdate`. Both fields default to `None`, so when a support agent sends only
`plan`, `name` is `None` and gets written to the customer. `tenants.name` is NOT NULL
(api/models/tenant.py:16), so the commit fails and the support agent gets a 500.

Support reported it twice last week: "changing a customer's plan fails with a server error
sometimes".

## Impact

Every plan change from the admin panel that does not also send the name fails. Support agents
work around it by retyping the customer's name.

## Proposed resolution

One of:

1. Make `name` required in `TenantUpdate`.
2. Skip `None` values in the loop.
3. Return 422 when a field is null.

## Notes

- Probably the same for `plan`.
- Should have a test.
