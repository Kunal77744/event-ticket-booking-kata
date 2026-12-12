class InsufficientSeatsError(Exception):
    """Raised when requested ticket count exceeds available seats."""


class BookingService:
    """Handles ticket booking domain rules."""

    def create_booking(self, event, user_id: int, tickets: int) -> None:
        """Validate seat availability and reserve tickets for an event."""
        if tickets > event.seats_available:
            raise InsufficientSeatsError(
                f"Requested {tickets} tickets, but only {event.seats_available} seats are available."
            )
        event.seats_available -= tickets
