
"""DocAgent - Chat API Routes."""

from fastapi import APIRouter, HTTPException, Request

from backend.schemas.chat import ChatRequest

router = APIRouter(
    prefix="/api",
    tags=["Chat"]
)


@router.post("/chat")
async def chat(
    request: ChatRequest,
    app_request: Request
):
    """Send a message to the document AI agent."""

    chat_service = app_request.app.state.chat_service

    try:

        return await chat_service.send_message(
            message=request.message,
            session_id=request.session_id
        )

    except ValueError as exc:

        raise HTTPException(
            status_code=400,
            detail=str(exc)
        )


@router.get("/sessions")
def get_sessions(app_request: Request):
    """Get all chat sessions."""

    chat_service = app_request.app.state.chat_service

    return chat_service.get_sessions()


@router.get("/sessions/{session_id}")
def get_session(
    session_id: int,
    app_request: Request
):
    """Get one chat session."""

    chat_service = app_request.app.state.chat_service

    session = chat_service.get_session(session_id)

    if not session:

        raise HTTPException(
            status_code=404,
            detail="Chat session not found"
        )

    return session
