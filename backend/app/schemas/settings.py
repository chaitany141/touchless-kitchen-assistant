"""Schemas for gesture and assistant configuration."""

from pydantic import BaseModel, Field


class GestureSettings(BaseModel):
    """Configurable gesture recognition thresholds and behavior."""

    confidence_threshold: float = Field(
        default=0.72,
        ge=0.3,
        le=0.99,
        description="Minimum recognition confidence required to accept a gesture.",
    )
    cooldown_ms: int = Field(
        default=1200,
        ge=200,
        le=5000,
        description="Cooldown period in milliseconds between consecutive commands.",
    )
    stability_frames: int = Field(
        default=3,
        ge=1,
        le=15,
        description="Consecutive frames a static gesture must persist before firing.",
    )
    swipe_velocity_threshold: float = Field(
        default=0.14,
        ge=0.04,
        le=0.6,
        description="Normalized horizontal displacement threshold for swipe detection.",
    )
    volume_step: int = Field(
        default=10,
        ge=2,
        le=30,
        description="Volume increment/decrement percentage per gesture.",
    )
    seek_seconds: int = Field(
        default=10,
        ge=5,
        le=60,
        description="Seconds to seek forward/backward on swipe gestures.",
    )
    frame_skip: int = Field(
        default=1,
        ge=1,
        le=5,
        description="Process every Nth animation frame to balance responsiveness.",
    )
    mirror_camera: bool = Field(
        default=True,
        description="Mirror webcam preview horizontally like a natural mirror.",
    )
    show_landmarks: bool = Field(
        default=True,
        description="Render detected hand landmarks and connections on the canvas.",
    )


class GestureSettingsUpdate(BaseModel):
    """Partial or full update payload for gesture settings."""

    confidence_threshold: float | None = Field(default=None, ge=0.3, le=0.99)
    cooldown_ms: int | None = Field(default=None, ge=200, le=5000)
    stability_frames: int | None = Field(default=None, ge=1, le=15)
    swipe_velocity_threshold: float | None = Field(default=None, ge=0.04, le=0.6)
    volume_step: int | None = Field(default=None, ge=2, le=30)
    seek_seconds: int | None = Field(default=None, ge=5, le=60)
    frame_skip: int | None = Field(default=None, ge=1, le=5)
    mirror_camera: bool | None = None
    show_landmarks: bool | None = None
