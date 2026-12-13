from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    app_name: str = "Event Ticket Booking System"
    database_url: str = "sqlite:///./ticket_booking.db"
    jwt_secret_key: str = "dev-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60
    admin_email: str | None = None
    admin_password: str | None = None

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("database_url")
    @classmethod
    def reject_in_memory_database(cls, value: str) -> str:
        normalized = value.strip().lower()
        if ":memory:" in normalized or "mode=memory" in normalized:
            raise ValueError("In-memory databases are not allowed; use PostgreSQL or a file-based SQLite database.")
        return value


settings = Settings()
