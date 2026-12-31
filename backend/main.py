
"""DocAgent - FastAPI backend application."""

import csv
import json
import logging
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from backend.config import get_settings
from backend.services import ChatService, DocumentService
from backend.routes import (
    analytics_router,
    chat_router,
    documents_router,
)
from backend.utils.logger import setup_logging


# =====================================
# Application Configuration
# =====================================

settings = get_settings()

setup_logging(
    settings.log_level,
    settings.log_dir,
)

logger = logging.getLogger(__name__)

app = FastAPI(
    title="DocAgent API",
    description="AI-powered document assistant",
    version="1.0.0",
)


# =====================================
# CORS Configuration
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# Shared Application Storage
# =====================================

# Temporary in-memory storage.
# Data will be lost when the server restarts.

documents = {}
sessions = {}

app.state.document_service = DocumentService(documents)
app.state.chat_service = ChatService(documents, sessions)


# =====================================
# Register API Routers
# =====================================

app.include_router(chat_router)
app.include_router(documents_router)
app.include_router(analytics_router)


# =====================================
# Extract Document Text
# =====================================

def extract_text(path: Path) -> str:
    """Extract readable text from supported documents."""

    suffix = path.suffix.lower()

    try:

        # TXT
        if suffix == ".txt":
            return path.read_text(
                encoding="utf-8",
                errors="ignore",
            )

        # JSON
        if suffix == ".json":
            data = json.loads(
                path.read_text(encoding="utf-8")
            )

            return json.dumps(
                data,
                indent=2,
                ensure_ascii=False,
            )

        # CSV
        if suffix == ".csv":
            with path.open(
                "r",
                encoding="utf-8-sig",
                errors="ignore",
            ) as file:
                return "\n".join(
                    ", ".join(row)
                    for row in csv.reader(file)
                )

        # PDF
        if suffix == ".pdf":
            from pypdf import PdfReader

            reader = PdfReader(str(path))

            return "\n".join(
                page.extract_text() or ""
                for page in reader.pages
            )

        # EXCEL
        if suffix == ".xlsx":
            from openpyxl import load_workbook

            workbook = load_workbook(
                path,
                read_only=True,
                data_only=True,
            )

            lines = []

            try:
                for sheet in workbook.worksheets:
                    lines.append(f"Sheet: {sheet.title}")

                    for row in sheet.iter_rows(
                        values_only=True
                    ):
                        values = [
                            str(value)
                            for value in row
                            if value is not None
                        ]

                        if values:
                            lines.append(", ".join(values))
            finally:
                workbook.close()

            return "\n".join(lines)

    except Exception as exc:
        logger.exception(
            "Document extraction failed: %s",
            path.name,
        )

        raise HTTPException(
            status_code=422,
            detail="Could not read document. Check the file format and content.",
        ) from exc

    raise HTTPException(
        status_code=400,
        detail="Unsupported file format",
    )


# =====================================
# Root Endpoint
# =====================================

@app.get("/", tags=["System"])
def root():
    return {
        "message": "Welcome to DocAgent API",
        "docs": "/docs",
        "health": "/api/health",
    }


# =====================================
# Health Check
# =====================================

@app.get("/api/health", tags=["System"])
def health():
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": app.version,
    }


# =====================================
# Authentication
# =====================================

@app.post(
    "/api/auth/login",
    tags=["Authentication"],
)
def login():
    # Demo authentication only.
    # Real user authentication is not implemented yet.

    return {
        "access_token": "local-demo-token",
        "token_type": "bearer",
    }


# =====================================
# Upload Document
# =====================================

@app.post(
    "/api/documents",
    tags=["Documents"],
)
async def upload_document(
    file: UploadFile = File(...),
):
    allowed_extensions = {
        ".pdf",
        ".csv",
        ".xlsx",
        ".txt",
        ".json",
    }

    original_filename = file.filename or ""

    # Normalize Windows and Unix-style paths.
    safe_name = original_filename.replace("\\", "/").split("/")[-1]

    if not safe_name:
        raise HTTPException(
            status_code=400,
            detail="Filename is required",
        )

    suffix = Path(safe_name).suffix.lower()

    if suffix not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file type",
        )

    max_size = settings.max_upload_mb * 1024 * 1024

    try:
        content = await file.read(max_size + 1)
    finally:
        await file.close()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty",
        )

    if len(content) > max_size:
        raise HTTPException(
            status_code=413,
            detail="File exceeds upload limit",
        )

    # Create storage directory.
    settings.upload_dir.mkdir(
        parents=True,
        exist_ok=True,
    )

    # Generate unique document ID.
    import uuid

    doc_id = str(uuid.uuid4())

    stored_path = settings.upload_dir / f"{doc_id}{suffix}"

    try:
        stored_path.write_bytes(content)

        extracted_text = extract_text(stored_path)

        # Save document through DocumentService.
        app.state.document_service.add_document(
            doc_id=doc_id,
            name=safe_name,
            size=len(content),
            text=extracted_text,
            path=str(stored_path),
            uploaded_at=datetime.now().isoformat(),
        )

    except Exception:
        stored_path.unlink(missing_ok=True)
        logger.exception(
            "Document upload failed: %s",
            safe_name,
        )
        raise

    logger.info(
        "Document uploaded successfully: %s",
        safe_name,
    )

    return {
        "message": "Document uploaded successfully",
        "id": doc_id,
        "name": safe_name,
        "filename": safe_name,
        "size": len(content),
    }


# =====================================
# Application Startup Information
# =====================================

@app.on_event("startup")
async def startup_event():
    logger.info("DocAgent API started successfully")
    logger.info("API documentation: /docs")
