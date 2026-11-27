import redis.asyncio as redis

from api.config import settings

_client: redis.Redis | None = None


def get_redis() -> redis.Redis:
    """The one Redis connection pool of the process. Sessions use it today."""
    global _client
    if _client is None:
        _client = redis.from_url(settings.redis_url, decode_responses=True)
    return _client
