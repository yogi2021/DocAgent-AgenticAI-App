
"""DocAgent - Chat API Tests."""

from fastapi.testclient import TestClient

from backend.main import app


def test_chat_without_documents():
    """Test chat when no relevant document exists."""

    with TestClient(app) as client:
        response = client.post(
            "/api/chat",
            json={
                "message": "Explain artificial intelligence"
            },
        )

        assert response.status_code == 200

        data = response.json()

        assert "session_id" in data
        assert "content" in data
        assert "sources" in data
        assert data["role"] == "assistant"

        # Verify session was created.
        session_response = client.get(
            f"/api/sessions/{data['session_id']}"
        )

        assert session_response.status_code == 200
        assert len(session_response.json()["messages"]) == 2


def test_chat_empty_message():
    """Test empty chat message validation."""

    with TestClient(app) as client:
        response = client.post(
            "/api/chat",
            json={"message": ""},
        )

        assert response.status_code == 422


def test_get_sessions():
    """Test retrieving chat sessions."""

    with TestClient(app) as client:
        response = client.get("/api/sessions")

        assert response.status_code == 200
        assert isinstance(response.json(), list)


def test_dashboard_analytics():
    """Test dashboard analytics endpoint."""

    with TestClient(app) as client:
        response = client.get("/api/analytics")

        assert response.status_code == 200

        data = response.json()

        assert "total_documents" in data
        assert "total_sessions" in data
        assert "total_messages" in data

        assert isinstance(data["total_documents"], int)
        assert isinstance(data["total_sessions"], int)
        assert isinstance(data["total_messages"], int)
