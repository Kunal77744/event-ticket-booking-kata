from datetime import datetime, timedelta, timezone
from decimal import Decimal
from types import SimpleNamespace

import pytest

from app.services.booking_service import (
    BookingAlreadyCancelledError,
    BookingPermissionError,
    BookingService,
    CancellationWindowClosedError,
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


def _make_booking(*, user_id: int = 42, event_id: int = 1, tickets: int = 3, status: str = "confirmed") -> SimpleNamespace:
    return SimpleNamespace(
        id=101,
        user_id=user_id,
        event_id=event_id,
        tickets=tickets,
        total_price=Decimal("1500.00"),
        booked_at=datetime.now(timezone.utc) - timedelta(hours=1),
        status=status,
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


def test_cancel_booking_by_non_owner_fails_and_leaves_state_unchanged():
    future_event = _make_event(seats_available=7)
    booking = _make_booking(user_id=42, tickets=3, status="confirmed")
    service = BookingService()

    with pytest.raises(BookingPermissionError):
        service.cancel_booking(booking=booking, event=future_event, user_id=99)

    assert booking.status == "confirmed"
    assert future_event.seats_available == 7


def test_cancel_booking_after_event_start_fails_and_leaves_state_unchanged():
    started_event = _make_event(days_offset=-1, seats_available=7)
    booking = _make_booking(user_id=42, tickets=3, status="confirmed")
    service = BookingService()

    with pytest.raises(CancellationWindowClosedError):
        service.cancel_booking(booking=booking, event=started_event, user_id=42)

    assert booking.status == "confirmed"
    assert started_event.seats_available == 7


def test_cancel_booking_before_event_start_marks_cancelled_and_restores_seats():
    future_event = _make_event(seats_available=7)
    booking = _make_booking(user_id=42, tickets=3, status="confirmed")
    service = BookingService()

    service.cancel_booking(booking=booking, event=future_event, user_id=42)

    assert booking.status == "cancelled"
    assert future_event.seats_available == 10


def test_cancel_already_cancelled_booking_fails_and_does_not_restore_seats_again():
    future_event = _make_event(seats_available=10)
    booking = _make_booking(user_id=42, tickets=3, status="cancelled")
    service = BookingService()

    with pytest.raises(BookingAlreadyCancelledError):
        service.cancel_booking(booking=booking, event=future_event, user_id=42)

    assert booking.status == "cancelled"
    assert future_event.seats_available == 10
