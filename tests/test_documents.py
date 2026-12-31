
"""DocAgent - Document API Tests."""

from fastapi.testclient import TestClient

from backend.main import app


def test_upload_document():

    """Test uploading a TXT document."""

    with TestClient(app) as client:

        response = client.post(
            "/api/documents",
            files={
                "file": (
                    "test.txt",
                    b"DocAgent document testing content.",
                    "text/plain"
                )
            }
        )

        assert response.status_code == 200

        data = response.json()

        assert data["message"] == "Document uploaded successfully"

        assert "id" in data

        assert data["name"] == "test.txt"


def test_list_documents():

    """Test retrieving uploaded documents."""

    with TestClient(app) as client:

        response = client.get("/api/documents")

        assert response.status_code == 200

        assert isinstance(response.json(), list)


def test_delete_document():

    """Test deleting an uploaded document."""

    with TestClient(app) as client:

        upload_response = client.post(
            "/api/documents",
            files={
                "file": (
                    "delete_test.txt",
                    b"Temporary document for deletion.",
                    "text/plain"
                )
            }
        )

        document_id = upload_response.json()["id"]

        delete_response = client.delete(
            f"/api/documents/{document_id}"
        )

        assert delete_response.status_code == 200

        assert (
            delete_response.json()["message"]
            == "Document deleted successfully"
        )
