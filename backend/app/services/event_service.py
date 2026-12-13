from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.datetime_utils import now_naive_utc, to_naive_utc
from app.models.booking import Booking
from app.models.event import Event
from app.schemas.event import EventCreate, EventUpdate


class EventNotFoundError(Exception):
    """Raised when an event cannot be found by ID."""


class DuplicateEventCodeError(Exception):
    """Raised when an event_code is already used by another event."""


class EventHasBookingsError(Exception):
    """Raised when attempting to delete an event that already has bookings."""


@dataclass(frozen=True)
class EventSearchFilters:
    """Optional filter criteria for searching events."""

    name: str | None = None
    venue: str | None = None
    category: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None
    min_price: Decimal | None = None
    max_price: Decimal | None = None


class EventService:
    """Handles event CRUD, search, and seat inventory management."""

    def get_event_or_raise(self, db: Session, event_id: int) -> Event:
        event = db.get(Event, event_id)
        if event is None:
            raise EventNotFoundError("Event not found.")
        return event

    def create_event(self, db: Session, payload: EventCreate) -> Event:
        self._ensure_unique_event_code(db, payload.event_code)

        event = Event(
            event_code=payload.event_code,
            name=payload.name,
            venue=payload.venue,
            category=payload.category,
            date_time=to_naive_utc(payload.date_time),
            ticket_price=payload.ticket_price,
            seats_available=payload.seats_available,
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return event

    def list_upcoming_events(self, db: Session, *, include_past: bool = False) -> list[Event]:
        base = select(Event) if include_past else self._upcoming_events_query()
        stmt = base.order_by(Event.date_time.asc())
        return list(db.scalars(stmt).all())

    def search_events(self, db: Session, filters: EventSearchFilters) -> list[Event]:
        stmt = self._upcoming_events_query()

        if filters.name:
            stmt = stmt.where(Event.name.ilike(f"%{filters.name.strip()}%"))
        if filters.venue:
            stmt = stmt.where(Event.venue.ilike(f"%{filters.venue.strip()}%"))
        if filters.category:
            stmt = stmt.where(Event.category.ilike(filters.category.strip()))
        if filters.start_date is not None:
            stmt = stmt.where(Event.date_time >= to_naive_utc(filters.start_date))
        if filters.end_date is not None:
            stmt = stmt.where(Event.date_time <= to_naive_utc(filters.end_date))
        if filters.min_price is not None:
            stmt = stmt.where(Event.ticket_price >= filters.min_price)
        if filters.max_price is not None:
            stmt = stmt.where(Event.ticket_price <= filters.max_price)

        return list(db.scalars(stmt.order_by(Event.date_time.asc())).all())

    def update_event(self, db: Session, event_id: int, payload: EventUpdate) -> Event:
        event = self.get_event_or_raise(db, event_id)
        self._ensure_unique_event_code(db, payload.event_code, exclude_event_id=event_id)

        event.event_code = payload.event_code
        event.name = payload.name
        event.venue = payload.venue
        event.category = payload.category
        event.date_time = to_naive_utc(payload.date_time)
        event.ticket_price = payload.ticket_price
        event.seats_available = payload.seats_available

        db.commit()
        db.refresh(event)
        return event

    def delete_event(self, db: Session, event_id: int) -> None:
        event = self.get_event_or_raise(db, event_id)
        has_bookings = db.scalar(
            select(Booking.id).where(Booking.event_id == event_id).limit(1)
        )
        if has_bookings is not None:
            raise EventHasBookingsError("Cannot delete an event that has existing bookings.")
        db.delete(event)
        db.commit()

    def add_seats(self, db: Session, event_id: int, seats: int) -> Event:
        event = self.get_event_or_raise(db, event_id)
        db.execute(
            update(Event)
            .where(Event.id == event_id)
            .values(seats_available=Event.seats_available + seats)
        )
        db.commit()
        db.refresh(event)
        return event

    @staticmethod
    def _upcoming_events_query():
        return select(Event).where(Event.date_time > now_naive_utc())

    @staticmethod
    def _ensure_unique_event_code(
        db: Session,
        event_code: str,
        *,
        exclude_event_id: int | None = None,
    ) -> None:
        stmt = select(Event).where(Event.event_code == event_code)
        if exclude_event_id is not None:
            stmt = stmt.where(Event.id != exclude_event_id)
        if db.scalar(stmt) is not None:
            raise DuplicateEventCodeError(f"Event code '{event_code}' already exists.")
