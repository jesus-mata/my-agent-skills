# 01: Back office tenant endpoint has no authentication

Status: ready-for-agent

Security review finding. `PATCH /admin/tenants/{id}` skips `TenantResolverMiddleware` (paths
under `/admin/` are passed straight through), so anyone who can reach the API can change a
tenant's plan without credentials. The endpoint must reject requests that do not come from a
signed-in support agent.

- [ ] Requests without a valid session get 401
- [ ] Add a test
