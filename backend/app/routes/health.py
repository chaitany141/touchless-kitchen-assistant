"""Health check endpoint."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import get_config

router = APIRouter(tags=["Health"])


@router.get("/health")
def health_check() -> dict:
    """Return service health and runtime metadata."""
    config = get_config()
    return {
        "status": "healthy",
        "service": config.app_name,
        "version": config.app_version,
        "environment": config.environment,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
