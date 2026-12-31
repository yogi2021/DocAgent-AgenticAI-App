
"""DocAgent - Chat Session Data Model."""

from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Message:

    """Represents a single chat message."""

    role: str

    content: str

    sources: list[str] = field(default_factory=list)

    created_at: str = field(
        default_factory=lambda: datetime.now().isoformat()
    )

    def to_dict(self) -> dict:

        return {
            "role": self.role,
            "content": self.content,
            "sources": self.sources,
            "created_at": self.created_at
        }


@dataclass
class ChatSession:

    """Represents a conversation session."""

    id: int

    title: str

    messages: list[Message] = field(default_factory=list)

    created_at: str = field(
        default_factory=lambda: datetime.now().isoformat()
    )

    def add_message(
        self,
        role: str,
        content: str,
        sources: list[str] | None = None
    ) -> None:

        self.messages.append(
            Message(
                role=role,
                content=content,
                sources=sources or []
            )
        )

    def to_dict(self) -> dict:

        return {
            "id": self.id,
            "title": self.title,
            "messages": [
                message.to_dict()
                for message in self.messages
            ],
            "created_at": self.created_at
        }
