from datetime import datetime, timedelta, timezone
from decimal import Decimal
from types import SimpleNamespace

import pytest

from app.services.booking_service import BookingService, InsufficientSeatsError


def test_booking_more_tickets_than_available_seats_fails_and_leaves_seats_unchanged():
    future_event = SimpleNamespace(
        id=1,
        event_code="CONF-2026",
        name="Backend Craft Conf",
        venue="Ahmedabad",
        category="conference",
        date_time=datetime.now(timezone.utc) + timedelta(days=7),
        ticket_price=Decimal("500.00"),
        seats_available=3,
    )

    service = BookingService()

    with pytest.raises(InsufficientSeatsError):
        service.create_booking(event=future_event, user_id=42, tickets=5)

    assert future_event.seats_available == 3
