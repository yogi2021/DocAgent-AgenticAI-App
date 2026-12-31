
"""DocAgent - Document API Schemas."""

from pydantic import BaseModel


class DocumentResponse(BaseModel):
    """Uploaded document information."""

    id: str

    name: str

    filename: str

    file_type: str

    size: int

    uploaded_at: str


class DocumentUploadResponse(BaseModel):
    """Document upload result."""

    message: str

    id: str

    name: str

    filename: str

    size: int


class DocumentDeleteResponse(BaseModel):
    """Document deletion result."""

    message: str
