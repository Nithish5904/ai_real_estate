"""End-to-end tests for the AI Real Estate API."""

from __future__ import annotations

import os
import tempfile
import uuid
from pathlib import Path

import pytest


# Use a temporary SQLite database per test session so tests are isolated.
@pytest.fixture(scope="session", autouse=True)
def _temp_db(tmp_path_factory):
    tmp_dir = tmp_path_factory.mktemp("aire-test")
    db_path = tmp_dir / "test.db"
    os.environ["APP_DB_URL"] = f"sqlite:///{db_path.as_posix()}"
    os.environ["APP_SECRET_KEY"] = "test-secret-key-which-is-long-enough"
    yield


@pytest.fixture(scope="session")
def client():
    # Import after env vars are set above
    from fastapi.testclient import TestClient

    from app.core.config import get_settings
    from app.core.database import init_db
    from app.main import app

    get_settings.cache_clear()  # type: ignore[attr-defined]
    init_db()
    return TestClient(app)


@pytest.fixture(scope="session")
def auth_token(client) -> str:
    email = f"alice-{uuid.uuid4().hex[:8]}@example.com"
    r = client.post(
        "/api/v1/auth/signup",
        json={"name": "Alice", "email": email, "password": "secret-pw-123"},
    )
    assert r.status_code == 201, r.text
    return r.json()["access_token"]


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_signup_and_login_flow(client):
    email = f"bob-{uuid.uuid4().hex[:8]}@example.com"
    r1 = client.post(
        "/api/v1/auth/signup",
        json={"name": "Bob", "email": email, "password": "hunter2hunter2"},
    )
    assert r1.status_code == 201
    assert r1.json()["user"]["email"] == email
    token = r1.json()["access_token"]

    # Duplicate signup -> 409
    r2 = client.post(
        "/api/v1/auth/signup",
        json={"name": "Bob", "email": email, "password": "hunter2hunter2"},
    )
    assert r2.status_code == 409

    # Login -> 200
    r3 = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "hunter2hunter2"},
    )
    assert r3.status_code == 200

    # Wrong password -> 401 (use a long-enough but incorrect password)
    r4 = client.post(
        "/api/v1/auth/login", json={"email": email, "password": "wrongpass-123"},
    )
    assert r4.status_code == 401

    # /me requires token
    r5 = client.get("/api/v1/auth/me")
    assert r5.status_code == 401

    r6 = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert r6.status_code == 200
    assert r6.json()["email"] == email


def test_predict_requires_auth(client):
    r = client.post(
        "/api/v1/predict",
        json={"location": "Whitefield", "area_sqft": 1200, "bedrooms": 3, "bathrooms": 2},
    )
    assert r.status_code == 401


def test_predict_happy_path(client, auth_token):
    headers = {"Authorization": f"Bearer {auth_token}"}

    locs = client.get("/api/v1/predict/locations", headers=headers).json()
    assert "Whitefield" in locs

    r = client.post(
        "/api/v1/predict",
        headers=headers,
        json={"location": "Whitefield", "area_sqft": 1200, "bedrooms": 3, "bathrooms": 2},
    )
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["predicted_price"] > 0
    assert body["price_low"] <= body["predicted_price"] <= body["price_high"]
    assert body["price_per_sqft"] > 0

    hist = client.get("/api/v1/predict/history", headers=headers).json()
    assert isinstance(hist, list) and len(hist) >= 1


def test_predict_validation(client, auth_token):
    headers = {"Authorization": f"Bearer {auth_token}"}

    # Unknown location
    r1 = client.post(
        "/api/v1/predict",
        headers=headers,
        json={"location": "Atlantis", "area_sqft": 1200, "bedrooms": 3, "bathrooms": 2},
    )
    assert r1.status_code == 400

    # Out-of-range area
    r2 = client.post(
        "/api/v1/predict",
        headers=headers,
        json={"location": "Whitefield", "area_sqft": 50, "bedrooms": 3, "bathrooms": 2},
    )
    assert r2.status_code == 422


def test_insights_endpoints(client):
    r1 = client.get("/api/v1/insights/summary")
    assert r1.status_code == 200
    assert r1.json()["total_listings"] > 0

    r2 = client.get("/api/v1/insights/by-location?top_n=5")
    assert r2.status_code == 200 and len(r2.json()) == 5

    r3 = client.get("/api/v1/insights/by-bhk")
    assert r3.status_code == 200 and len(r3.json()) > 0

    r4 = client.get("/api/v1/insights/best-investments?limit=3")
    assert r4.status_code == 200 and len(r4.json()) == 3
