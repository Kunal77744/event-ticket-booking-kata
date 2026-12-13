from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.datetime_utils import to_naive_utc
from app.core.security import get_current_user, require_admin
from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User
from app.schemas.booking import BookTicketsRequest, BookingResponse
from app.schemas.event import AddSeatsRequest, EventResponse
from app.services.booking_service import (
    BookingAlreadyCancelledError,
    BookingPermissionError,
    BookingService,
    CancellationWindowClosedError,
    InsufficientSeatsError,
    InvalidTicketCountError,
    PastEventBookingError,
)
from app.services.event_service import EventNotFoundError, EventService

router = APIRouter(prefix="/api", tags=["bookings"])
booking_service = BookingService()
event_service = EventService()


@router.post(
    "/events/{event_id}/book",
    response_model=BookingResponse,
    status_code=status.HTTP_201_CREATED,
)
def book_tickets(
    event_id: int,
    payload: BookTicketsRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Booking:
    """Book tickets for an upcoming event."""
    try:
        event = event_service.get_event_or_raise(db, event_id)
        record = booking_service.create_booking(
            event=event,
            user_id=current_user.id,
            tickets=payload.tickets,  # type: ignore[arg-type]
        )
    except EventNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    except (InvalidTicketCountError, PastEventBookingError, InsufficientSeatsError) as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    booking = Booking(
        user_id=record.user_id,
        event_id=record.event_id,
        tickets=record.tickets,
        total_price=record.total_price,
        booked_at=to_naive_utc(record.booked_at),
        status=record.status,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


@router.post("/events/{event_id}/add-seats", response_model=EventResponse)
def add_seats(
    event_id: int,
    payload: AddSeatsRequest,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
) -> Event:
    """Add seats to an event (Admin only)."""
    try:
        return event_service.add_seats(db, event_id, payload.seats)
    except EventNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.get("/bookings/me", response_model=list[BookingResponse])
def list_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[Booking]:
    """List bookings belonging to the authenticated user."""
    stmt = (
        select(Booking)
        .where(Booking.user_id == current_user.id)
        .order_by(Booking.booked_at.desc())
    )
    return list(db.scalars(stmt).all())


@router.post("/bookings/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> Booking:
    """Cancel a booking owned by the authenticated user before the event starts."""
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found.")

    try:
        event = event_service.get_event_or_raise(db, booking.event_id)
        booking_service.cancel_booking(
            booking=booking,
            event=event,
            user_id=current_user.id,
        )
    except EventNotFoundError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    except BookingPermissionError as exc:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail=str(exc)) from exc
    except BookingAlreadyCancelledError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    except CancellationWindowClosedError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

    db.commit()
    db.refresh(booking)
    return booking
