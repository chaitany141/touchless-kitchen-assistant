"""In-memory logical assistant session management service."""

from datetime import datetime, timezone
from threading import Lock
from uuid import uuid4

from app.schemas.session import SessionStartRequest, SessionStatus


class SessionService:
    """Tracks logical assistant start/stop lifecycle."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._status = SessionStatus()

    def start_session(self, payload: SessionStartRequest | None = None) -> SessionStatus:
        """Start a new logical assistant session or return the active one."""
        with self._lock:
            now = datetime.now(timezone.utc)
            camera_label = payload.camera_label if payload else None
            self._status = SessionStatus(
                session_id=str(uuid4()),
                status="active",
                started_at=now,
                stopped_at=None,
                camera_label=camera_label,
                commands_dispatched=0,
            )
            return self._status.model_copy()

    def stop_session(self) -> SessionStatus:
        """Stop the currently active logical assistant session."""
        with self._lock:
            now = datetime.now(timezone.utc)
            self._status = self._status.model_copy(
                update={
                    "status": "idle",
                    "stopped_at": now,
                }
            )
            return self._status.model_copy()

    def get_status(self) -> SessionStatus:
        """Return the current session status."""
        with self._lock:
            return self._status.model_copy()


session_service = SessionService()
