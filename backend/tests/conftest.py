from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.database import Base, get_db
from app.main import app


@pytest.fixture()
def db_session(tmp_path: Path) -> Generator[Session, None, None]:
    """Provide an isolated file-based SQLite session per test."""
    db_file = tmp_path / "test_ticket_booking.db"
    engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False},
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    Base.metadata.create_all(bind=engine)

    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """Provide a FastAPI TestClient wired to the test database session."""

    def _override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = _override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def register_user(
    client: TestClient,
    *,
    name: str = "Test User",
    email: str = "user@example.com",
    password: str = "StrongPass123!",
    role: str | None = None,
):
    payload: dict[str, str] = {
        "name": name,
        "email": email,
        "password": password,
    }
    if role is not None:
        payload["role"] = role
    return client.post("/api/auth/register", json=payload)


def login_and_get_headers(
    client: TestClient,
    *,
    email: str = "user@example.com",
    password: str = "StrongPass123!",
) -> dict[str, str]:
    response = client.post(
        "/api/auth/login",
        json={"email": email, "password": password},
    )
    token = response.json().get("access_token", "")
    return {"Authorization": f"Bearer {token}"}


def create_admin_and_get_headers(
    client: TestClient,
    db_session: Session,
    *,
    name: str = "Admin",
    email: str = "admin@example.com",
    password: str = "StrongPass123!",
) -> dict[str, str]:
    """Register a user and promote them to admin directly in the test DB."""
    from sqlalchemy import select

    from app.models.user import User

    register_user(client, name=name, email=email, password=password)
    admin_user = db_session.scalar(select(User).where(User.email == email.strip().lower()))
    assert admin_user is not None
    admin_user.role = "admin"
    db_session.commit()
    return login_and_get_headers(client, email=email, password=password)
