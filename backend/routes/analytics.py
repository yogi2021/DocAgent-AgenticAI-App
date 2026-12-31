
"""DocAgent - Analytics API Routes."""

from fastapi import APIRouter, Request

router = APIRouter(
    prefix="/api",
    tags=["Analytics"]
)


@router.get("/analytics")
def get_analytics(app_request: Request):
    """Get dashboard statistics."""

    document_service = app_request.app.state.document_service

    chat_service = app_request.app.state.chat_service

    return {
        "total_documents": document_service.count_documents(),
        "total_sessions": chat_service.count_sessions(),
        "total_messages": chat_service.count_messages()
    }
