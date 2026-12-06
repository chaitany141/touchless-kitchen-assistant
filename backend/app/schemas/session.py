"""Schemas for logical assistant session lifecycle."""

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


class SessionStartRequest(BaseModel):
    """Optional metadata when starting an assistant session."""

    camera_label: Optional[str] = Field(
        default=None,
        max_length=120,
        description="Optional label of the active client camera device.",
    )


class SessionStatus(BaseModel):
    """Current state of the logical assistant session."""

    session_id: Optional[str] = None
    status: Literal["idle", "active"] = "idle"
    started_at: Optional[datetime] = None
    stopped_at: Optional[datetime] = None
    camera_label: Optional[str] = None
    commands_dispatched: int = Field(default=0, ge=0)
