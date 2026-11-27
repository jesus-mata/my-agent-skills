from fastapi import APIRouter, Cookie, HTTPException
from pydantic import BaseModel

from api.db import session_scope
from api.models.tenant import Tenant
from api.sessions.store import SessionStore

router = APIRouter(prefix="/admin/tenants")


class TenantUpdate(BaseModel):
    name: str | None = None
    plan: str | None = None


@router.patch("/{tenant_id}")
async def update_tenant(tenant_id: int, body: TenantUpdate, session_id: str = Cookie(default="")):
    """Back office: a support agent changes a tenant's settings. Only sent fields change."""
    if await SessionStore().agent_for(session_id) is None:
        raise HTTPException(status_code=401)
    async with session_scope() as session:
        tenant = await session.get(Tenant, tenant_id)
        if tenant is None:
            raise HTTPException(status_code=404)
        for field, value in body.model_dump(exclude_unset=True).items():
            setattr(tenant, field, value)
        return {"id": tenant.id, "name": tenant.name, "plan": tenant.plan}
