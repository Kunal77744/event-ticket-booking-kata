from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal, Protocol

BookingStatus = Literal["confirmed", "cancelled"]


class BookableEvent(Protocol):
    """Minimal event contract required for ticket booking."""

    id: int
    date_time: datetime
    ticket_price: Decimal
    seats_available: int


class InsufficientSeatsError(Exception):
    """Raised when requested ticket count exceeds available seats."""


class InvalidTicketCountError(Exception):
    """Raised when requested ticket count is not a positive whole integer."""


class PastEventBookingError(Exception):
    """Raised when attempting to book an event that has already started or passed."""


@dataclass(frozen=True)
class BookingRecord:
    """Confirmed booking details produced by BookingService."""

    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: BookingStatus = "confirmed"


def _to_utc(dt: datetime) -> datetime:
    """Normalize a naive or timezone-aware datetime to UTC."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


class BookingService:
    """Handles ticket booking domain rules."""

    def create_booking(
        self,
        event: BookableEvent,
        user_id: int,
        tickets: int,
    ) -> BookingRecord:
        """Validate booking rules, reserve seats, and return a confirmed booking record."""
        now = datetime.now(timezone.utc)
        self._validate_booking_request(event=event, tickets=tickets, now=now)

        event.seats_available -= tickets
        return self._build_confirmed_booking(
            event=event,
            user_id=user_id,
            tickets=tickets,
            booked_at=now,
        )

    def _validate_booking_request(
        self,
        event: BookableEvent,
        tickets: object,
        now: datetime,
    ) -> None:
        self._ensure_valid_ticket_count(tickets)
        self._ensure_event_upcoming(event, now)
        self._ensure_seats_available(event, tickets)  # type: ignore[arg-type]

    @staticmethod
    def _ensure_valid_ticket_count(tickets: object) -> None:
        if isinstance(tickets, bool) or not isinstance(tickets, int) or tickets < 1:
            raise InvalidTicketCountError("Ticket count must be a whole number of at least 1.")

    @staticmethod
    def _ensure_event_upcoming(event: BookableEvent, now: datetime) -> None:
        if _to_utc(event.date_time) <= now:
            raise PastEventBookingError(
                "Cannot book tickets for an event that has already started or passed."
            )

    @staticmethod
    def _ensure_seats_available(event: BookableEvent, tickets: int) -> None:
        if tickets > event.seats_available:
            raise InsufficientSeatsError(
                f"Requested {tickets} tickets, but only {event.seats_available} seats are available."
            )

    @staticmethod
    def _build_confirmed_booking(
        event: BookableEvent,
        user_id: int,
        tickets: int,
        booked_at: datetime,
    ) -> BookingRecord:
        total_price = event.ticket_price * tickets
        return BookingRecord(
            user_id=user_id,
            event_id=event.id,
            tickets=tickets,
            total_price=total_price,
            booked_at=booked_at,
            status="confirmed",
        )
