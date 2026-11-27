from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from api.models.tenant import find_tenant_by_api_key


class TenantResolverMiddleware(BaseHTTPMiddleware):
    """Resolves the tenant from the X-API-Key header and stores it on request.state.tenant.

    Back office routes (/admin/...) authenticate separately and carry no tenant.
    """

    async def dispatch(self, request, call_next):
        if request.url.path.startswith("/admin/"):
            return await call_next(request)
        tenant = await find_tenant_by_api_key(request.headers.get("X-API-Key", ""))
        if tenant is None:
            return JSONResponse({"error": "invalid_api_key"}, status_code=401)
        request.state.tenant = tenant
        return await call_next(request)
