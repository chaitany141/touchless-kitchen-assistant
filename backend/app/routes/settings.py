"""Gesture configuration endpoints."""

from fastapi import APIRouter

from app.schemas.settings import GestureSettings, GestureSettingsUpdate
from app.services.settings_service import settings_service

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("", response_model=GestureSettings)
def get_settings() -> GestureSettings:
    """Fetch current gesture and assistant settings."""
    return settings_service.get_settings()


@router.put("", response_model=GestureSettings)
def update_settings(payload: GestureSettingsUpdate) -> GestureSettings:
    """Update gesture thresholds, cooldowns, and display preferences."""
    return settings_service.update_settings(payload)
