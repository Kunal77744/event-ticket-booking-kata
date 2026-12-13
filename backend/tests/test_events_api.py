from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from tests.conftest import create_admin_and_get_headers, login_and_get_headers, register_user


def _event_payload(
    *,
    event_code: str = "CONF-101",
    name: str = "Python Summit",
    venue: str = "Ahmedabad",
    category: str = "conference",
    days_offset: int = 10,
    ticket_price: str = "499.00",
    seats_available: int = 100,
) -> dict:
    event_time = (datetime.now(timezone.utc) + timedelta(days=days_offset)).isoformat()
    return {
        "event_code": event_code,
        "name": name,
        "venue": venue,
        "category": category,
        "date_time": event_time,
        "ticket_price": ticket_price,
        "seats_available": seats_available,
    }


def _setup_user_and_admin_headers(
    client: TestClient,
    db_session: Session,
) -> tuple[dict[str, str], dict[str, str]]:
    register_user(client, name="Regular", email="user@example.com")
    return (
        login_and_get_headers(client, email="user@example.com"),
        create_admin_and_get_headers(client, db_session, email="admin@example.com"),
    )


def test_create_event_requires_admin_role(client: TestClient, db_session: Session):
    user_headers, admin_headers = _setup_user_and_admin_headers(client, db_session)
    payload = _event_payload()

    unauth_res = client.post("/api/events", json=payload)
    user_res = client.post("/api/events", json=payload, headers=user_headers)
    admin_res = client.post("/api/events", json=payload, headers=admin_headers)

    assert unauth_res.status_code == 401
    assert user_res.status_code == 403
    assert admin_res.status_code == 201
    assert admin_res.json()["event_code"] == "CONF-101"


def test_create_and_update_event_reject_duplicate_event_code(client: TestClient, db_session: Session):
    _, admin_headers = _setup_user_and_admin_headers(client, db_session)

    first = client.post("/api/events", json=_event_payload(event_code="UNIQ-1"), headers=admin_headers)
    second = client.post("/api/events", json=_event_payload(event_code="UNIQ-2"), headers=admin_headers)
    dup_create = client.post("/api/events", json=_event_payload(event_code="UNIQ-1"), headers=admin_headers)

    assert first.status_code == 201
    assert second.status_code == 201
    assert dup_create.status_code in (400, 409)

    second_id = second.json()["id"]
    dup_update = client.put(
        f"/api/events/{second_id}",
        json=_event_payload(event_code="UNIQ-1", name="Updated Name"),
        headers=admin_headers,
    )
    assert dup_update.status_code in (400, 409)


def test_list_upcoming_events_excludes_past_events(client: TestClient, db_session: Session):
    user_headers, admin_headers = _setup_user_and_admin_headers(client, db_session)
    client.post("/api/events", json=_event_payload(event_code="PAST-1", days_offset=-2), headers=admin_headers)
    client.post("/api/events", json=_event_payload(event_code="FUT-1", days_offset=5), headers=admin_headers)

    response = client.get("/api/events", headers=user_headers)

    assert response.status_code == 200
    codes = [item["event_code"] for item in response.json()]
    assert "FUT-1" in codes
    assert "PAST-1" not in codes


def test_search_events_filters_by_name_venue_category_date_and_price(client: TestClient, db_session: Session):
    user_headers, admin_headers = _setup_user_and_admin_headers(client, db_session)
    client.post(
        "/api/events",
        json=_event_payload(
            event_code="ROCK-1",
            name="Rock Night",
            venue="Mumbai Arena",
            category="concert",
            days_offset=5,
            ticket_price="1200.00",
        ),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=_event_payload(
            event_code="TECH-1",
            name="Craft Conf",
            venue="Ahmedabad Hall",
            category="conference",
            days_offset=20,
            ticket_price="300.00",
        ),
        headers=admin_headers,
    )

    by_name = client.get("/api/events/search?name=Rock", headers=user_headers)
    by_venue = client.get("/api/events/search?venue=Ahmedabad", headers=user_headers)
    by_category = client.get("/api/events/search?category=concert", headers=user_headers)
    by_price = client.get("/api/events/search?min_price=1000&max_price=1500", headers=user_headers)
    start_date = (datetime.now(timezone.utc) + timedelta(days=10)).isoformat()
    end_date = (datetime.now(timezone.utc) + timedelta(days=25)).isoformat()
    by_date = client.get(
        "/api/events/search",
        params={"start_date": start_date, "end_date": end_date},
        headers=user_headers,
    )

    assert by_name.status_code == 200 and [e["event_code"] for e in by_name.json()] == ["ROCK-1"]
    assert by_venue.status_code == 200 and [e["event_code"] for e in by_venue.json()] == ["TECH-1"]
    assert by_category.status_code == 200 and [e["event_code"] for e in by_category.json()] == ["ROCK-1"]
    assert by_price.status_code == 200 and [e["event_code"] for e in by_price.json()] == ["ROCK-1"]
    assert by_date.status_code == 200 and [e["event_code"] for e in by_date.json()] == ["TECH-1"]


def test_search_events_excludes_past_events_by_default(client: TestClient, db_session: Session):
    user_headers, admin_headers = _setup_user_and_admin_headers(client, db_session)
    client.post(
        "/api/events",
        json=_event_payload(event_code="PAST-ROCK", name="Rock Classic", days_offset=-3),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=_event_payload(event_code="FUT-ROCK", name="Rock Live", days_offset=5),
        headers=admin_headers,
    )

    response = client.get("/api/events/search?name=Rock", headers=user_headers)

    assert response.status_code == 200
    assert [e["event_code"] for e in response.json()] == ["FUT-ROCK"]


def test_delete_event_with_bookings_returns_409_conflict(client: TestClient, db_session: Session):
    user_headers, admin_headers = _setup_user_and_admin_headers(client, db_session)
    event = client.post(
        "/api/events",
        json=_event_payload(event_code="DEL-BOOKED", seats_available=5),
        headers=admin_headers,
    ).json()

    book_res = client.post(
        f"/api/events/{event['id']}/book",
        json={"tickets": 1},
        headers=user_headers,
    )
    assert book_res.status_code == 201

    delete_res = client.delete(f"/api/events/{event['id']}", headers=admin_headers)
    assert delete_res.status_code == 409


def test_seed_demo_data_is_idempotent(db_session: Session):
    from sqlalchemy import select

    from app.core.datetime_utils import now_naive_utc
    from app.core.seed import seed_demo_data
    from app.models.event import Event

    seed_demo_data(db_session)
    first_count = len(db_session.scalars(select(Event)).all())
    seed_demo_data(db_session)
    events = list(db_session.scalars(select(Event)).all())

    assert len(events) == first_count
    assert any(e.seats_available > 0 and e.date_time > now_naive_utc() for e in events)
    assert any(e.seats_available == 0 and e.date_time > now_naive_utc() for e in events)
    assert any(e.date_time <= now_naive_utc() for e in events)


def test_list_events_with_include_past_allows_admin_and_ignores_non_admin(
    client: TestClient,
    db_session: Session,
):
    user_headers, admin_headers = _setup_user_and_admin_headers(client, db_session)
    client.post(
        "/api/events",
        json=_event_payload(event_code="PAST-ADM", days_offset=-2),
        headers=admin_headers,
    )
    client.post(
        "/api/events",
        json=_event_payload(event_code="FUT-ADM", days_offset=5),
        headers=admin_headers,
    )

    user_res = client.get("/api/events?include_past=true", headers=user_headers)
    admin_res = client.get("/api/events?include_past=true", headers=admin_headers)

    assert user_res.status_code == 200
    assert [e["event_code"] for e in user_res.json()] == ["FUT-ADM"]

    assert admin_res.status_code == 200
    assert [e["event_code"] for e in admin_res.json()] == ["PAST-ADM", "FUT-ADM"]
