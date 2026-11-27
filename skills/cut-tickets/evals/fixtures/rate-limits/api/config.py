from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:dev@localhost:5432/postgres"
    redis_url: str = "redis://localhost:6379/0"
    session_ttl_seconds: int = 3600


settings = Settings()
