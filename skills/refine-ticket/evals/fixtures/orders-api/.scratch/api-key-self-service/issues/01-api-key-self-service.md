# 01: Tenant self-service for API keys

Status: ready-for-agent

Tenants email support every time they need an API key. Let them manage their keys themselves:

- a tenant developer can list the tenant's API keys (masked), create a new one with a label, and
  revoke one
- keys can have an expiry date, and an expired key stops working
- rotating a key keeps the old one valid for 24 hours
- every create, revoke and rotate is written to an audit log that support agents can read in
  the back office
- the tenant's owner gets an email when a key is created or revoked
- a dashboard page for all of the above
