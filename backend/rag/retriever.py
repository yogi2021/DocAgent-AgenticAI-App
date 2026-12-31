
"""DocAgent - Document Retrieval System."""

import re
from typing import Any


class DocumentRetriever:
    """Retrieve relevant document paragraphs using keyword matching."""

    def __init__(self, max_results: int = 5):
        self.max_results = max_results

    def tokenize(self, text: str) -> set[str]:
        """Convert text into lowercase keywords."""

        return {
            word
            for word in re.findall(r"\b[a-zA-Z0-9]+\b", text.lower())
            if len(word) > 2
        }

    def retrieve(
        self,
        question: str,
        documents: dict[str, dict[str, Any]]
    ) -> list[dict[str, Any]]:
        """Find relevant paragraphs from uploaded documents."""

        question_words = self.tokenize(question)

        if not question_words:
            return []

        results = []

        for doc_id, document in documents.items():

            content = document.get("text", "")

            paragraphs = [
                paragraph.strip()
                for paragraph in content.splitlines()
                if paragraph.strip()
            ]

            scored_paragraphs = []

            for paragraph in paragraphs:

                paragraph_words = self.tokenize(paragraph)

                score = len(
                    question_words.intersection(paragraph_words)
                )

                if score > 0:
                    scored_paragraphs.append(
                        (score, paragraph)
                    )

            scored_paragraphs.sort(
                key=lambda item: item[0],
                reverse=True
            )

            if scored_paragraphs:

                relevant_text = "\n".join(
                    paragraph
                    for _, paragraph in scored_paragraphs[
                        :self.max_results
                    ]
                )

                results.append({
                    "id": doc_id,
                    "name": document.get("name", "Unknown"),
                    "text": relevant_text,
                    "score": sum(
                        score
                        for score, _ in scored_paragraphs
                    )
                })

        results.sort(
            key=lambda item: item["score"],
            reverse=True
        )

        return results[:self.max_results]
