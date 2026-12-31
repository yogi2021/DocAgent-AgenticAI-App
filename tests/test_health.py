
"""DocAgent - Health and Configuration Tests."""

import pytest

from fastapi.testclient import TestClient
from pydantic import ValidationError

from backend.config import Settings
from backend.main import app


def test_health():

    """Check whether API health endpoint works."""

    with TestClient(app) as client:

        response = client.get("/api/health")

    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "ok"

    assert "app" in data

    assert "version" in data


def test_short_secret_key_rejected():

    """Ensure short secret keys are rejected."""

    with pytest.raises(ValidationError):

        Settings(secret_key="short")
