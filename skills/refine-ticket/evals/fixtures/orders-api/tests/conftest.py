import pytest
from httpx import ASGITransport, AsyncClient

from api.db import engine, session_scope
from api.main import create_app
from api.models.tenant import ApiKey, Base, Tenant
from api.redis_client import get_redis


@pytest.fixture
async def client():
    """The HTTP seam: the real app, in process, against the Postgres and Redis of docker-compose."""
    async with AsyncClient(transport=ASGITransport(app=create_app()), base_url="http://test") as c:
        yield c


@pytest.fixture(autouse=True)
async def clean_state():
    """A fresh schema and an empty Redis for every test."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    await get_redis().flushdb()
    yield


@pytest.fixture
async def make_tenant():
    """Creates a tenant with as many API keys as asked. tenant.keys holds the key strings."""

    async def _make(name: str, keys: int = 1) -> Tenant:
        async with session_scope() as session:
            tenant = Tenant(name=name)
            session.add(tenant)
            await session.flush()
            tenant.keys = [f"{name}-key-{i}" for i in range(keys)]
            session.add_all(ApiKey(tenant_id=tenant.id, key=k) for k in tenant.keys)
        return tenant

    return _make


@pytest.fixture
async def seeded_tenant(make_tenant):
    return await make_tenant("acme", keys=2)


@pytest.fixture
def frozen_clock():
    """A clock tests can move: frozen_clock.now += 61."""

    class Clock:
        now = 1_700_000_000.0

        def __call__(self) -> float:
            return self.now

    return Clock()
