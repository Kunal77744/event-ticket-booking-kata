from fastapi.testclient import TestClient

from tests.conftest import register_user


def test_register_user_succeeds_and_omits_password(client: TestClient):
    response = register_user(
        client,
        name="Alice",
        email="alice@example.com",
        password="Password123!",
    )

    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "alice@example.com"
    assert data["name"] == "Alice"
    assert "password" not in data
    assert "hashed_password" not in data


def test_register_duplicate_email_is_rejected(client: TestClient):
    first = register_user(client, email="dup@example.com")
    assert first.status_code == 201

    second = register_user(client, email="dup@example.com")
    assert second.status_code in (400, 409)


def test_login_with_valid_credentials_returns_jwt(client: TestClient):
    register_user(client, email="bob@example.com", password="Password123!")

    response = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "Password123!"},
    )

    assert response.status_code == 200
    data = response.json()
    assert data["token_type"].lower() == "bearer"
    assert isinstance(data["access_token"], str)
    assert len(data["access_token"].split(".")) == 3


def test_login_with_invalid_credentials_is_rejected(client: TestClient):
    register_user(client, email="carol@example.com", password="Password123!")

    wrong_password = client.post(
        "/api/auth/login",
        json={"email": "carol@example.com", "password": "WrongPassword!"},
    )
    unknown_user = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "Password123!"},
    )

    assert wrong_password.status_code == 401
    assert unknown_user.status_code == 401


def test_register_ignores_admin_role_in_payload_and_assigns_user_role(client: TestClient):
    response = register_user(
        client,
        name="Mallory",
        email="mallory@example.com",
        password="Password123!",
        role="admin",
    )

    assert response.status_code == 201
    assert response.json()["role"] == "user"
