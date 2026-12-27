
"""DocAgent - FastAPI backend."""

import csv
import json
import logging
import uuid

from datetime import datetime
from pathlib import Path

import httpx

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.config import get_settings
from backend.utils.logger import setup_logging


# =====================================
# Application Configuration
# =====================================

settings = get_settings()

setup_logging(
    settings.log_level,
    settings.log_dir
)

logger = logging.getLogger(__name__)

app = FastAPI(
    title="DocAgent API",
    version="1.0.0"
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
# Temporary In-Memory Storage
# =====================================

documents = {}
sessions = {}


# =====================================
# Request Models
# =====================================

class ChatRequest(BaseModel):

    message: str

    session_id: int | None = None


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
                errors="ignore"
            )

        # JSON
        if suffix == ".json":

            data = json.loads(
                path.read_text(encoding="utf-8")
            )

            return json.dumps(
                data,
                indent=2,
                ensure_ascii=False
            )

        # CSV
        if suffix == ".csv":

            with path.open(
                "r",
                encoding="utf-8-sig",
                errors="ignore"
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
                data_only=True
            )

            lines = []

            for sheet in workbook.worksheets:

                lines.append(
                    f"Sheet: {sheet.title}"
                )

                for row in sheet.iter_rows(
                    values_only=True
                ):

                    lines.append(
                        ", ".join(
                            str(value)
                            for value in row
                            if value is not None
                        )
                    )

            workbook.close()

            return "\n".join(lines)

    except Exception as exc:

        logger.exception(
            "Document extraction failed: %s",
            path.name
        )

        raise HTTPException(
            status_code=422,
            detail=f"Could not read document: {exc}"
        )

    raise HTTPException(
        status_code=400,
        detail="Unsupported file format"
    )


# =====================================
# Retrieve Relevant Document Context
# =====================================

def retrieve_context(question: str) -> list[dict]:

    """Simple keyword-based document retrieval."""

    words = {
        word.lower().strip(".,?!:;()[]{}")
        for word in question.split()
        if len(word) > 2
    }

    results = []

    for doc in documents.values():

        content = doc["text"]

        paragraphs = [
            paragraph.strip()
            for paragraph in content.splitlines()
            if paragraph.strip()
        ]

        scored = []

        for paragraph in paragraphs:

            lower = paragraph.lower()

            score = sum(
                1
                for word in words
                if word in lower
            )

            if score:

                scored.append(
                    (score, paragraph)
                )

        scored.sort(
            key=lambda item: item[0],
            reverse=True
        )

        if scored:

            results.append({
                "name": doc["name"],
                "text": "\n".join(
                    paragraph
                    for _, paragraph in scored[:5]
                )
            })

    return results


# =====================================
# Generate AI Answer
# =====================================

async def generate_answer(
    question: str,
    contexts: list[dict]
) -> str:

    """Generate an answer using Ollama or document excerpts."""

    if not contexts:

        return (
            "I couldn't find relevant information "
            "in your uploaded documents. "
            "Please upload a document or ask a "
            "question related to its content."
        )

    context_text = "\n\n".join(
        f"Document: {item['name']}\n{item['text']}"
        for item in contexts
    )

    prompt = f"""You are DocAgent, an AI document assistant.

Answer the user's question using only the provided document context.

If the answer is not present, clearly say that the documents do not contain it.

Do not invent facts.

DOCUMENT CONTEXT:
{context_text}

USER QUESTION:
{question}

ANSWER:"""

    if settings.llm_provider == "ollama":

        try:

            async with httpx.AsyncClient(
                timeout=90
            ) as client:

                response = await client.post(
                    f"{settings.llm_base_url.rstrip('/')}/api/generate",
                    json={
                        "model": settings.llm_model,
                        "prompt": prompt,
                        "stream": False
                    }
                )

                response.raise_for_status()

                return response.json().get(
                    "response",
                    ""
                ).strip()

        except Exception as exc:

            logger.warning(
                "Ollama unavailable; using document excerpts: %s",
                exc
            )

    return (
        "I found the following relevant information "
        "in your documents:\n\n"
        + context_text
    )


# =====================================
# Root Endpoint
# =====================================

@app.get("/")
def root():

    return {
        "message": "Welcome to DocAgent API",
        "docs": "/docs"
    }


# =====================================
# Health Check
# =====================================

@app.get("/api/health", tags=["System"])
def health():

    return {
        "status": "ok",
        "app": settings.app_name,
        "version": app.version
    }


# =====================================
# Authentication
# =====================================

@app.post(
    "/api/auth/login",
    tags=["Authentication"]
)
def login():

    # Demo authentication only.
    # Real authentication is not implemented yet.

    return {
        "access_token": "local-demo-token",
        "token_type": "bearer"
    }


# =====================================
# Upload Document
# =====================================

@app.post(
    "/api/documents",
    tags=["Documents"]
)
async def upload_document(
    file: UploadFile = File(...)
):

    allowed = {
        ".pdf",
        ".csv",
        ".xlsx",
        ".txt",
        ".json"
    }

    filename = file.filename or ""

    suffix = Path(filename).suffix.lower()

    if suffix not in allowed:

        raise HTTPException(
            status_code=400,
            detail="Unsupported file type"
        )

    max_size = settings.max_upload_mb * 1024 * 1024

    content = await file.read(max_size + 1)

    if len(content) > max_size:

        raise HTTPException(
            status_code=413,
            detail="File exceeds upload limit"
        )

    doc_id = str(uuid.uuid4())

    safe_name = Path(filename).name

    stored_path = (
        settings.upload_dir /
        f"{doc_id}{suffix}"
    )

    settings.upload_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    stored_path.write_bytes(content)

    try:

        text = extract_text(stored_path)

    except Exception:

        stored_path.unlink(missing_ok=True)

        raise

    documents[doc_id] = {

        "id": doc_id,

        "name": safe_name,

        "size": len(content),

        "text": text,

        "path": str(stored_path),

        "uploaded_at": datetime.now().isoformat()

    }

    logger.info(
        "Document uploaded: %s",
        safe_name
    )

    return {

        "message": "Document uploaded successfully",

        "id": doc_id,

        "name": safe_name,

        "filename": safe_name,

        "size": len(content)

    }


# =====================================
# Get All Documents
# =====================================

@app.get(
    "/api/documents",
    tags=["Documents"]
)
def list_documents():

    return [

        {

            "id": doc["id"],

            "name": doc["name"],

            "filename": doc["name"],

            "file_type": Path(
                doc["name"]
            ).suffix.lstrip(".").upper(),

            "size": doc["size"],

            "uploaded_at": doc["uploaded_at"]

        }

        for doc in documents.values()

    ]


# =====================================
# Delete Document
# =====================================

@app.delete(
    "/api/documents/{doc_id}",
    tags=["Documents"]
)
def delete_document(doc_id: str):

    doc = documents.pop(
        doc_id,
        None
    )

    if not doc:

        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    Path(doc["path"]).unlink(
        missing_ok=True
    )

    logger.info(
        "Document deleted: %s",
        doc["name"]
    )

    return {
        "message": "Document deleted successfully"
    }


# =====================================
# Chat With Documents
# =====================================

@app.post(
    "/api/chat",
    tags=["Chat"]
)
async def chat(request: ChatRequest):

    question = request.message.strip()

    if not question:

        raise HTTPException(
            status_code=400,
            detail="Message is required"
        )

    session_id = request.session_id

    if session_id not in sessions:

        session_id = int(
            datetime.now().timestamp() * 1000
        )

        sessions[session_id] = {

            "id": session_id,

            "title": question[:40],

            "messages": []

        }

    contexts = retrieve_context(question)

    answer = await generate_answer(
        question,
        contexts
    )

    sources = [
        item["name"]
        for item in contexts
    ]

    sessions[session_id]["messages"].append({

        "role": "user",

        "content": question,

        "sources": []

    })

    sessions[session_id]["messages"].append({

        "role": "assistant",

        "content": answer,

        "sources": sources

    })

    return {

        "session_id": session_id,

        "role": "assistant",

        "content": answer,

        "sources": sources

    }


# =====================================
# Get Chat Sessions
# =====================================

@app.get(
    "/api/sessions",
    tags=["Chat"]
)
def get_sessions():

    return list(
        sessions.values()
    )


# =====================================
# Dashboard Analytics
# =====================================

@app.get(
    "/api/analytics",
    tags=["Analytics"]
)
def analytics():

    total_messages = sum(

        len(session["messages"])

        for session in sessions.values()

    )

    return {

        "total_documents": len(documents),

        "total_sessions": len(sessions),

        "total_messages": total_messages

    }
