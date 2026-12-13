from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.core.datetime_utils import now_naive_utc
from app.core.security import hash_password
from app.models import Booking, Event, User  # noqa: F401


def ensure_startup_admin(db: Session) -> User | None:
    """Idempotently create or promote the configured startup admin user."""
    if not settings.admin_email or not settings.admin_password:
        return None

    normalized_email = settings.admin_email.strip().lower()
    existing = db.scalar(select(User).where(User.email == normalized_email))
    if existing is not None:
        if existing.role != "admin":
            existing.role = "admin"
            db.commit()
            db.refresh(existing)
        return existing

    admin = User(
        name="Admin",
        email=normalized_email,
        hashed_password=hash_password(settings.admin_password),
        role="admin",
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return admin


def seed_demo_data(db: Session) -> None:
    """Idempotently seed upcoming, sold-out, and past/started demo events."""
    now = now_naive_utc()
    demo_events = [
        {
            "event_code": "DEMO-CONF-2026",
            "name": "Software Craftsmanship Summit",
            "venue": "Ahmedabad Convention Center",
            "category": "conference",
            "date_time": now + timedelta(days=7),
            "ticket_price": Decimal("799.00"),
            "seats_available": 45,
        },
        {
            "event_code": "DEMO-CONCERT-2026",
            "name": "Indie Rock Night",
            "venue": "Mumbai Dome",
            "category": "concert",
            "date_time": now + timedelta(days=12),
            "ticket_price": Decimal("1250.00"),
            "seats_available": 30,
        },
        {
            "event_code": "DEMO-SOLDOUT-2026",
            "name": "Championship Finals",
            "venue": "Pune Stadium",
            "category": "sports",
            "date_time": now + timedelta(days=18),
            "ticket_price": Decimal("1500.00"),
            "seats_available": 0,
        },
        {
            "event_code": "DEMO-PAST-2026",
            "name": "Opening Keynote Replay",
            "venue": "Bengaluru Auditorium",
            "category": "theatre",
            "date_time": now - timedelta(days=2),
            "ticket_price": Decimal("399.00"),
            "seats_available": 20,
        },
    ]

    created = False
    for payload in demo_events:
        exists = db.scalar(select(Event).where(Event.event_code == payload["event_code"]))
        if exists is None:
            db.add(Event(**payload))
            created = True

    if created:
        db.commit()


def main() -> None:
    """Run startup admin creation and demo event seeding from the CLI."""
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        ensure_startup_admin(db)
        seed_demo_data(db)


if __name__ == "__main__":
    main()
