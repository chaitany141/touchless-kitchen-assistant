"""In-memory settings management service."""

from threading import Lock

from app.schemas.settings import GestureSettings, GestureSettingsUpdate


class SettingsService:
    """Manages runtime gesture configuration without external databases."""

    def __init__(self) -> None:
        self._lock = Lock()
        self._settings = GestureSettings()

    def get_settings(self) -> GestureSettings:
        """Return a copy of the current gesture settings."""
        with self._lock:
            return self._settings.model_copy()

    def update_settings(self, payload: GestureSettingsUpdate) -> GestureSettings:
        """Apply validated partial updates and return the updated settings."""
        with self._lock:
            updates = payload.model_dump(exclude_none=True)
            self._settings = self._settings.model_copy(update=updates)
            return self._settings.model_copy()

    def reset_settings(self) -> GestureSettings:
        """Restore default gesture configuration."""
        with self._lock:
            self._settings = GestureSettings()
            return self._settings.model_copy()


settings_service = SettingsService()
