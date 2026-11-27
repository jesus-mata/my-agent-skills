from sqlalchemy import Integer, String, select
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from api.db import session_scope


class Base(DeclarativeBase):
    pass


class Tenant(Base):
    __tablename__ = "tenants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    plan: Mapped[str] = mapped_column(String(50), default="standard")


class ApiKey(Base):
    __tablename__ = "api_keys"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    tenant_id: Mapped[int] = mapped_column(Integer, index=True)
    key: Mapped[str] = mapped_column(String(64), unique=True)


async def find_tenant_by_api_key(key: str) -> Tenant | None:
    async with session_scope() as session:
        row = await session.execute(
            select(Tenant).join(ApiKey, ApiKey.tenant_id == Tenant.id).where(ApiKey.key == key)
        )
        return row.scalar_one_or_none()
