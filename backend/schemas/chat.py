
"""DocAgent - Chat API Schemas."""

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Validate incoming chat requests."""

    message: str = Field(
        min_length=1,
        max_length=10000
    )

    session_id: int | None = None


class ChatMessageResponse(BaseModel):
    """Chat message response."""

    role: str

    content: str

    sources: list[str] = []


class ChatSessionResponse(BaseModel):
    """Chat session response."""

    id: int

    title: str

    messages: list[ChatMessageResponse] = []
