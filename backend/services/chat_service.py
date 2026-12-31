
"""DocAgent - Chat Management Service."""

import logging
from datetime import datetime
from typing import Any

from backend.agents.document_agent import DocumentAgent
from backend.rag.retriever import DocumentRetriever

logger = logging.getLogger(__name__)


class ChatService:
    """Manage chat sessions and AI responses."""

    def __init__(
        self,
        documents: dict | None = None,
        sessions: dict | None = None
    ):

        self.documents = documents if documents is not None else {}

        self.sessions = sessions if sessions is not None else {}

        self.retriever = DocumentRetriever()

        self.agent = DocumentAgent()

    async def send_message(
        self,
        message: str,
        session_id: int | None = None
    ) -> dict:

        """Process user message and generate AI response."""

        question = message.strip()

        if not question:
            raise ValueError("Message cannot be empty.")

        # Create new session when required
        if session_id not in self.sessions:

            session_id = int(
                datetime.now().timestamp() * 1000
            )

            self.sessions[session_id] = {
                "id": session_id,
                "title": question[:40],
                "messages": [],
                "created_at": datetime.now().isoformat()
            }

        # Retrieve relevant document context
        contexts = self.retriever.retrieve(
            question,
            self.documents
        )

        # Generate AI response
        answer = await self.agent.generate_answer(
            question,
            contexts
        )

        sources = [
            item["name"]
            for item in contexts
        ]

        # Store conversation
        session = self.sessions[session_id]

        session["messages"].append({
            "role": "user",
            "content": question,
            "sources": []
        })

        session["messages"].append({
            "role": "assistant",
            "content": answer,
            "sources": sources
        })

        logger.info(
            "Chat response generated for session %s",
            session_id
        )

        return {
            "session_id": session_id,
            "role": "assistant",
            "content": answer,
            "sources": sources
        }

    def get_sessions(self) -> list[dict]:

        """Return all chat sessions."""

        return list(self.sessions.values())

    def get_session(self, session_id: int) -> dict | None:

        """Get one chat session."""

        return self.sessions.get(session_id)

    def count_sessions(self) -> int:

        """Return total chat sessions."""

        return len(self.sessions)

    def count_messages(self) -> int:

        """Return total stored messages."""

        return sum(
            len(session["messages"])
            for session in self.sessions.values()
        )
