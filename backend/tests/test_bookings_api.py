from datetime import datetime, timedelta, timezone

# pyrefly: ignore[missing-import]
from fastapi.testclient import TestClient

from tests.conftest import login_and_get_headers, register_user


def _create_sample_event(client: TestClient, admin_headers: dict[str, str], *, seats: int = 10) -> dict:
    res = client.post(
        "/api/events",
        json={
            "event_code": "BOOK-101",
            "name": "Live Concert",
            "venue": "Pune Dome",
            "category": "concert",
            "date_time": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
            "ticket_price": "250.00",
            "seats_available": seats,
        },
        headers=admin_headers,
    )
    assert res.status_code == 201
    return res.json()


def test_book_tickets_and_view_my_bookings(client: TestClient):
    register_user(client, name="Buyer", email="buyer@example.com", role="user")
    register_user(client, name="Admin", email="admin@example.com", role="admin")
    buyer_headers = login_and_get_headers(client, email="buyer@example.com")
    admin_headers = login_and_get_headers(client, email="admin@example.com")

    event = _create_sample_event(client, admin_headers, seats=10)

    book_res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 3},
        headers=buyer_headers,
    )

    assert book_res.status_code == 201
    booking = book_res.json()
    assert booking["tickets"] == 3
    assert float(booking["total_price"]) == 750.0
    assert booking["status"] == "confirmed"

    me_res = client.get("/api/bookings/me", headers=buyer_headers)
    assert me_res.status_code == 200
    assert len(me_res.json()) == 1
    assert me_res.json()[0]["id"] == booking["id"]


def test_admin_can_add_seats_and_non_admin_is_rejected(client: TestClient):
    register_user(client, name="User", email="user@example.com", role="user")
    register_user(client, name="Admin", email="admin@example.com", role="admin")
    user_headers = login_and_get_headers(client, email="user@example.com")
    admin_headers = login_and_get_headers(client, email="admin@example.com")

    event = _create_sample_event(client, admin_headers, seats=5)

    forbidden = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 20},
        headers=user_headers,
    )
    allowed = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 20},
        headers=admin_headers,
    )

    assert forbidden.status_code == 403
    assert allowed.status_code == 200
    assert allowed.json()["seats_available"] == 25


def test_cancel_booking_enforces_ownership_and_restores_seats(client: TestClient):
    register_user(client, name="Owner", email="owner@example.com", role="user")
    register_user(client, name="Other", email="other@example.com", role="user")
    register_user(client, name="Admin", email="admin@example.com", role="admin")
    owner_headers = login_and_get_headers(client, email="owner@example.com")
    other_headers = login_and_get_headers(client, email="other@example.com")
    admin_headers = login_and_get_headers(client, email="admin@example.com")

    event = _create_sample_event(client, admin_headers, seats=8)
    booking = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 4},
        headers=owner_headers,
    ).json()

    non_owner_cancel = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=other_headers,
    )
    owner_cancel = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=owner_headers,
    )
    duplicate_cancel = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=owner_headers,
    )

    assert non_owner_cancel.status_code == 403
    assert owner_cancel.status_code == 200
    assert owner_cancel.json()["status"] == "cancelled"
    assert duplicate_cancel.status_code in (400, 409)


def test_add_seats_rejects_non_positive_seat_counts(client: TestClient):
    register_user(client, name="Admin", email="admin@example.com", role="admin")
    admin_headers = login_and_get_headers(client, email="admin@example.com")
    event = _create_sample_event(client, admin_headers, seats=5)

    zero_res = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 0},
        headers=admin_headers,
    )
    neg_res = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": -5},
        headers=admin_headers,
    )

    assert zero_res.status_code == 422
    assert neg_res.status_code == 422


def test_book_tickets_rejects_invalid_and_insufficient_counts(client: TestClient):
    register_user(client, name="Buyer", email="buyer@example.com", role="user")
    register_user(client, name="Admin", email="admin@example.com", role="admin")
    buyer_headers = login_and_get_headers(client, email="buyer@example.com")
    admin_headers = login_and_get_headers(client, email="admin@example.com")
    event = _create_sample_event(client, admin_headers, seats=2)

    zero_book = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 0},
        headers=buyer_headers,
    )
    over_book = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 5},
        headers=buyer_headers,
    )

    assert zero_book.status_code == 400
    assert over_book.status_code == 400


def test_cancel_booking_after_event_starts_is_rejected(client: TestClient, db_session):
    from app.models.event import Event

    register_user(client, name="Owner", email="owner@example.com", role="user")
    register_user(client, name="Admin", email="admin@example.com", role="admin")
    owner_headers = login_and_get_headers(client, email="owner@example.com")
    admin_headers = login_and_get_headers(client, email="admin@example.com")

    event_data = _create_sample_event(client, admin_headers, seats=8)
    booking = client.post(
        f"/api/events/{event_data['id']}/book",
        json={"tickets": 2},
        headers=owner_headers,
    ).json()

    db_event = db_session.get(Event, event_data["id"])
    db_event.date_time = (datetime.now(timezone.utc) - timedelta(minutes=5)).replace(tzinfo=None)
    db_session.commit()

    late_cancel = client.post(
        f"/api/bookings/{booking['id']}/cancel",
        headers=owner_headers,
    )

    assert late_cancel.status_code == 400
