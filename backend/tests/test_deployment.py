from pathlib import Path

from fastapi.testclient import TestClient


def test_cors_preflight_allows_configured_origin(client: TestClient):
    response = client.options(
        "/api/health",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_requirements_includes_email_validator():
    req_path = Path(__file__).resolve().parents[1] / "requirements.txt"
    content = req_path.read_text(encoding="utf-8").lower()
    assert "email-validator" in content
