"""Assistant session lifecycle endpoints."""

from fastapi import APIRouter

from app.schemas.session import SessionStartRequest, SessionStatus
from app.services.session_service import session_service

router = APIRouter(prefix="/session", tags=["Session"])


@router.post("/start", response_model=SessionStatus)
def start_session(payload: SessionStartRequest | None = None) -> SessionStatus:
    """Start a logical assistant session."""
    return session_service.start_session(payload)


@router.post("/stop", response_model=SessionStatus)
def stop_session() -> SessionStatus:
    """Stop the active logical assistant session."""
    return session_service.stop_session()


@router.get("/status", response_model=SessionStatus)
def get_session_status() -> SessionStatus:
    """Return the current logical assistant session status."""
    return session_service.get_status()
