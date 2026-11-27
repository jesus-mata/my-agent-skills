from fastapi import FastAPI

from api.admin.tenants import router as admin_tenants_router
from api.middleware.tenant import TenantResolverMiddleware
from api.routes.orders import router as orders_router


def create_app() -> FastAPI:
    app = FastAPI(title="Orders API")
    # Middleware runs in reverse order of registration: the last one added runs first.
    app.add_middleware(TenantResolverMiddleware)
    app.include_router(orders_router)
    app.include_router(admin_tenants_router)
    return app


app = create_app()
