
"""DocAgent - API Route Modules."""

from backend.routes.chat import router as chat_router
from backend.routes.documents import router as documents_router
from backend.routes.analytics import router as analytics_router

__all__ = [
    "chat_router",
    "documents_router",
    "analytics_router"
]

