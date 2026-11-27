from fastapi import APIRouter, Request

router = APIRouter()


@router.get("/orders")
async def list_orders(request: Request):
    tenant = request.state.tenant
    return {"tenant_id": tenant.id, "orders": []}
