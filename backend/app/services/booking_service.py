from typing import Protocol


class BookableEvent(Protocol):
    """Minimal event contract required for seat reservation."""

    seats_available: int


class InsufficientSeatsError(Exception):
    """Raised when requested ticket count exceeds available seats."""


class BookingService:
    """Handles ticket booking domain rules."""

    def create_booking(
        self,
        event: BookableEvent,
        user_id: int,
        tickets: int,
    ) -> None:
        """Validate seat availability and reserve tickets for an event."""
        self._ensure_seats_available(event, tickets)
        event.seats_available -= tickets

    @staticmethod
    def _ensure_seats_available(event: BookableEvent, tickets: int) -> None:
        if tickets > event.seats_available:
            raise InsufficientSeatsError(
                f"Requested {tickets} tickets, but only {event.seats_available} seats are available."
            )
