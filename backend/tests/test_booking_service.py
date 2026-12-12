from datetime import datetime, timedelta, timezone
from decimal import Decimal
from types import SimpleNamespace

import pytest

from app.services.booking_service import (
    BookingService,
    InsufficientSeatsError,
    InvalidTicketCountError,
    PastEventBookingError,
)


def _make_event(*, days_offset: int = 7, seats_available: int = 10, ticket_price: Decimal = Decimal("500.00")) -> SimpleNamespace:
    return SimpleNamespace(
        id=1,
        event_code="CONF-2026",
        name="Backend Craft Conf",
        venue="Ahmedabad",
        category="conference",
        date_time=datetime.now(timezone.utc) + timedelta(days=days_offset),
        ticket_price=ticket_price,
        seats_available=seats_available,
    )


def test_booking_more_tickets_than_available_seats_fails_and_leaves_seats_unchanged():
    future_event = _make_event(seats_available=3)
    service = BookingService()

    with pytest.raises(InsufficientSeatsError):
        service.create_booking(event=future_event, user_id=42, tickets=5)

    assert future_event.seats_available == 3


@pytest.mark.parametrize("invalid_tickets", [0, -2, True, 1.5])
def test_booking_non_positive_or_non_whole_tickets_fails_and_leaves_seats_unchanged(invalid_tickets):
    future_event = _make_event(seats_available=5)
    service = BookingService()

    with pytest.raises(InvalidTicketCountError):
        service.create_booking(event=future_event, user_id=42, tickets=invalid_tickets)

    assert future_event.seats_available == 5


def test_booking_past_event_fails_and_leaves_seats_unchanged():
    past_event = _make_event(days_offset=-1, seats_available=5)
    service = BookingService()

    with pytest.raises(PastEventBookingError):
        service.create_booking(event=past_event, user_id=42, tickets=2)

    assert past_event.seats_available == 5


def test_valid_booking_calculates_total_price_and_decrements_seats():
    future_event = _make_event(seats_available=10, ticket_price=Decimal("450.50"))
    service = BookingService()

    booking = service.create_booking(event=future_event, user_id=42, tickets=3)

    assert future_event.seats_available == 7
    assert booking.user_id == 42
    assert booking.event_id == future_event.id
    assert booking.tickets == 3
    assert booking.total_price == Decimal("1351.50")
    assert booking.status == "confirmed"
