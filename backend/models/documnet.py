
"""DocAgent - Document Data Model."""

from dataclasses import dataclass
from datetime import datetime
from pathlib import Path


@dataclass
class Document:

    """Represents an uploaded document."""

    id: str

    name: str

    size: int

    text: str

    path: str

    uploaded_at: str

    @property
    def file_type(self) -> str:

        """Return document extension."""

        return Path(self.name).suffix.lstrip(".").upper()

    def to_dict(self) -> dict:

        """Convert document into dictionary."""

        return {
            "id": self.id,
            "name": self.name,
            "filename": self.name,
            "size": self.size,
            "file_type": self.file_type,
            "uploaded_at": self.uploaded_at
        }
