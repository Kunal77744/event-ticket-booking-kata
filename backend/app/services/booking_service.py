from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from typing import Protocol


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
    status: str = "confirmed"


class BookingService:
    """Handles ticket booking domain rules."""

    def create_booking(
        self,
        event: BookableEvent,
        user_id: int,
        tickets: int,
    ) -> BookingRecord:
        """Validate booking rules, reserve seats, and return a confirmed booking record."""
        self._ensure_valid_ticket_count(tickets)
        self._ensure_event_upcoming(event)
        self._ensure_seats_available(event, tickets)

        event.seats_available -= tickets
        total_price = event.ticket_price * tickets
        return BookingRecord(
            user_id=user_id,
            event_id=event.id,
            tickets=tickets,
            total_price=total_price,
            booked_at=datetime.now(timezone.utc),
            status="confirmed",
        )

    @staticmethod
    def _ensure_valid_ticket_count(tickets: object) -> None:
        if isinstance(tickets, bool) or not isinstance(tickets, int) or tickets < 1:
            raise InvalidTicketCountError("Ticket count must be a whole number of at least 1.")

    @staticmethod
    def _ensure_event_upcoming(event: BookableEvent) -> None:
        event_dt = event.date_time
        if event_dt.tzinfo is None:
            event_dt = event_dt.replace(tzinfo=timezone.utc)
        else:
            event_dt = event_dt.astimezone(timezone.utc)
        if event_dt <= datetime.now(timezone.utc):
            raise PastEventBookingError("Cannot book tickets for an event that has already started or passed.")

    @staticmethod
    def _ensure_seats_available(event: BookableEvent, tickets: int) -> None:
        if tickets > event.seats_available:
            raise InsufficientSeatsError(
                f"Requested {tickets} tickets, but only {event.seats_available} seats are available."
            )
