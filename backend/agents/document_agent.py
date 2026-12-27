
"""DocAgent - Document AI Agent."""

import logging
from typing import Any

from backend.config import get_settings

logger = logging.getLogger(__name__)


class DocumentAgent:
    """
    AI agent responsible for answering
    questions using document context.
    """

    def __init__(self):

        self.settings = get_settings()

        self.name = "DocAgent"

    def build_prompt(
        self,
        question: str,
        contexts: list[dict[str, Any]]
    ) -> str:

        """Build a prompt using retrieved document context."""

        context_text = "\n\n".join(
            f"Document: {item['name']}\n{item['text']}"
            for item in contexts
        )

        return f"""
You are DocAgent, an intelligent document assistant.

Your responsibilities:
1. Answer using only the supplied document context.
2. Do not invent information.
3. If information is missing, clearly mention it.
4. Give clear and easy-to-understand answers.

DOCUMENT CONTEXT:
{context_text}

USER QUESTION:
{question}

ANSWER:
"""

    async def generate_answer(
        self,
        question: str,
        contexts: list[dict[str, Any]]
    ) -> str:

        """Generate an answer using the configured LLM."""

        if not contexts:

            return (
                "I couldn't find relevant information "
                "in your uploaded documents."
            )

        prompt = self.build_prompt(
            question,
            contexts
        )

        if self.settings.llm_provider == "ollama":

            try:

                import httpx

                async with httpx.AsyncClient(
                    timeout=90
                ) as client:

                    response = await client.post(
                        f"{self.settings.llm_base_url.rstrip('/')}/api/generate",
                        json={
                            "model": self.settings.llm_model,
                            "prompt": prompt,
                            "stream": False
                        }
                    )

                    response.raise_for_status()

                    answer = response.json().get(
                        "response",
                        ""
                    ).strip()

                    if answer:
                        return answer

            except Exception as exc:

                logger.warning(
                    "LLM generation failed: %s",
                    exc
                )

        return (
            "I found relevant information in your documents:\n\n"
            + "\n\n".join(
                item["text"] for item in contexts
            )
        )
