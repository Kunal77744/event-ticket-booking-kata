from dataclasses import dataclass
from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal, Protocol

BookingStatus = Literal["confirmed", "cancelled"]
CONFIRMED_STATUS: BookingStatus = "confirmed"
CANCELLED_STATUS: BookingStatus = "cancelled"


class BookableEvent(Protocol):
    """Minimal event contract required for ticket booking."""

    id: int
    date_time: datetime
    ticket_price: Decimal
    seats_available: int


class CancellableBooking(Protocol):
    """Minimal booking contract required for cancellation."""

    user_id: int
    tickets: int
    status: str


class InsufficientSeatsError(Exception):
    """Raised when requested ticket count exceeds available seats."""


class InvalidTicketCountError(Exception):
    """Raised when requested ticket count is not a positive whole integer."""


class PastEventBookingError(Exception):
    """Raised when attempting to book an event that has already started or passed."""


class BookingPermissionError(Exception):
    """Raised when a user attempts to cancel someone else's booking."""


class CancellationWindowClosedError(Exception):
    """Raised when attempting to cancel a booking at or after event start time."""


class BookingAlreadyCancelledError(Exception):
    """Raised when attempting to cancel a booking that is already cancelled."""


@dataclass(frozen=True)
class BookingRecord:
    """Confirmed booking details produced by BookingService."""

    user_id: int
    event_id: int
    tickets: int
    total_price: Decimal
    booked_at: datetime
    status: BookingStatus = CONFIRMED_STATUS


def _to_utc(dt: datetime) -> datetime:
    """Normalize a naive or timezone-aware datetime to UTC."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _has_event_started(event: BookableEvent, now: datetime) -> bool:
    """Return True when the event start time is at or before the given UTC instant."""
    return _to_utc(event.date_time) <= now


class BookingService:
    """Handles ticket booking and cancellation domain rules."""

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

    def cancel_booking(
        self,
        booking: CancellableBooking,
        event: BookableEvent,
        user_id: int,
    ) -> None:
        """Validate cancellation rules, mark booking cancelled, and restore seats."""
        now = datetime.now(timezone.utc)
        self._validate_cancellation_request(
            booking=booking,
            event=event,
            user_id=user_id,
            now=now,
        )

        booking.status = CANCELLED_STATUS
        event.seats_available += booking.tickets

    def _validate_booking_request(
        self,
        event: BookableEvent,
        tickets: object,
        now: datetime,
    ) -> None:
        self._ensure_valid_ticket_count(tickets)
        self._ensure_event_upcoming(event, now)
        self._ensure_seats_available(event, tickets)  # type: ignore[arg-type]

    def _validate_cancellation_request(
        self,
        booking: CancellableBooking,
        event: BookableEvent,
        user_id: int,
        now: datetime,
    ) -> None:
        self._ensure_booking_owner(booking, user_id)
        self._ensure_not_already_cancelled(booking)
        self._ensure_cancellation_window_open(event, now)

    @staticmethod
    def _ensure_valid_ticket_count(tickets: object) -> None:
        if isinstance(tickets, bool) or not isinstance(tickets, int) or tickets < 1:
            raise InvalidTicketCountError("Ticket count must be a whole number of at least 1.")

    @staticmethod
    def _ensure_event_upcoming(event: BookableEvent, now: datetime) -> None:
        if _has_event_started(event, now):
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
    def _ensure_booking_owner(booking: CancellableBooking, user_id: int) -> None:
        if booking.user_id != user_id:
            raise BookingPermissionError("Only the user who made this booking can cancel it.")

    @staticmethod
    def _ensure_not_already_cancelled(booking: CancellableBooking) -> None:
        if booking.status == CANCELLED_STATUS:
            raise BookingAlreadyCancelledError("Booking has already been cancelled.")

    @staticmethod
    def _ensure_cancellation_window_open(event: BookableEvent, now: datetime) -> None:
        if _has_event_started(event, now):
            raise CancellationWindowClosedError(
                "Cannot cancel a booking at or after the event start time."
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
            status=CONFIRMED_STATUS,
        )
