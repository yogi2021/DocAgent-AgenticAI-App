
"""DocAgent - Document API Routes."""

from fastapi import APIRouter, HTTPException, Request

router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)


@router.get("")
def list_documents(app_request: Request):
    """Get all uploaded documents."""

    document_service = app_request.app.state.document_service

    return document_service.get_all_documents()


@router.delete("/{doc_id}")
def delete_document(
    doc_id: str,
    app_request: Request
):
    """Delete an uploaded document."""

    document_service = app_request.app.state.document_service

    deleted = document_service.delete_document(doc_id)

    if not deleted:

        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return {
        "message": "Document deleted successfully"
    }
