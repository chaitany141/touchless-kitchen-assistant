"""Application settings loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class AppConfig(BaseSettings):
    """Runtime configuration for the FastAPI backend."""

    app_name: str = "Touchless Kitchen Assistant API"
    app_version: str = "1.0.0"
    environment: str = "development"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    frontend_dist_dir: str = str(
        Path(__file__).resolve().parents[3] / "frontend" / "dist"
    )

    model_config = SettingsConfigDict(
        env_prefix="TKA_",
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> List[str]:
        """Return parsed list of allowed CORS origins."""
        return [
            origin.strip()
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]


@lru_cache
def get_config() -> AppConfig:
    """Return cached application configuration."""
    return AppConfig()
