
"""DocAgent - Document Management Service."""

import logging
from pathlib import Path
from typing import Any

logger = logging.getLogger(__name__)


class DocumentService:
    """Manage uploaded documents."""

    def __init__(self, storage: dict | None = None):

        self.documents = storage if storage is not None else {}

    def add_document(
        self,
        doc_id: str,
        name: str,
        size: int,
        text: str,
        path: str,
        uploaded_at: str
    ) -> dict:

        """Register a successfully uploaded document."""

        document = {
            "id": doc_id,
            "name": name,
            "size": size,
            "text": text,
            "path": path,
            "uploaded_at": uploaded_at
        }

        self.documents[doc_id] = document

        logger.info("Document registered: %s", name)

        return document

    def get_all_documents(self) -> list[dict]:

        """Return document metadata."""

        return [
            {
                "id": doc["id"],
                "name": doc["name"],
                "filename": doc["name"],
                "file_type": Path(doc["name"]).suffix.lstrip(".").upper(),
                "size": doc["size"],
                "uploaded_at": doc["uploaded_at"]
            }
            for doc in self.documents.values()
        ]

    def get_document(self, doc_id: str) -> dict | None:

        """Find a document by ID."""

        return self.documents.get(doc_id)

    def delete_document(self, doc_id: str) -> bool:

        """Delete document metadata and stored file."""

        document = self.documents.pop(doc_id, None)

        if not document:
            return False

        Path(document["path"]).unlink(missing_ok=True)

        logger.info(
            "Document deleted: %s",
            document["name"]
        )

        return True

    def count_documents(self) -> int:

        """Return total uploaded documents."""

        return len(self.documents)
