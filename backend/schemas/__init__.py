"""DocAgent - API Schemas."""

from backend.schemas.chat import (
    ChatRequest,
    ChatMessageResponse,
    ChatSessionResponse,
)

from backend.schemas.document import (
    DocumentResponse,
    DocumentUploadResponse,
    DocumentDeleteResponse,
)

__all__ = [
    "ChatRequest",
    "ChatMessageResponse",
    "ChatSessionResponse",
    "DocumentResponse",
    "DocumentUploadResponse",
    "DocumentDeleteResponse",
]