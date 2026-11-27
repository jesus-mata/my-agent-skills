import time
from collections.abc import Callable

from api.config import settings
from api.redis_client import get_redis


class SessionStore:
    """Back office sessions, kept in Redis. The clock is injected so tests control time."""

    def __init__(self, clock: Callable[[], float] = time.time):
        self._clock = clock

    async def create(self, session_id: str, agent_id: int) -> None:
        expires_at = self._clock() + settings.session_ttl_seconds
        await get_redis().hset(f"session:{session_id}", mapping={"agent_id": agent_id, "expires_at": expires_at})

    async def agent_for(self, session_id: str) -> int | None:
        data = await get_redis().hgetall(f"session:{session_id}")
        if not data or float(data["expires_at"]) <= self._clock():
            return None
        return int(data["agent_id"])
