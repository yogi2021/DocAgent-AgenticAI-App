
"""DocAgent - Document API Schemas."""

from pydantic import BaseModel, Field


class DocumentResponse(BaseModel):
    """Uploaded document information."""

    id: str
    name: str
    filename: str
    file_type: str
    size: int = Field(ge=0)
    uploaded_at: str


class DocumentUploadResponse(BaseModel):
    """Document upload result."""

    message: str
    id: str
    name: str
    filename: str
    size: int = Field(ge=0)


class DocumentDeleteResponse(BaseModel):
    """Document deletion result."""

    message: str
