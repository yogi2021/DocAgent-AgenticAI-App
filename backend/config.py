
"""DocAgent - Application Configuration."""

from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


# Project root directory
BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):

    """Application settings loaded from .env."""

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    # Application Settings
    app_name: str = "DocAgent"
    app_env: Literal[
        "development",
        "production",
        "test"
    ] = "development"

    log_level: str = "INFO"

    # Security
    secret_key: SecretStr = Field(
        min_length=32
    )

    # Database Settings
    db_host: str = "127.0.0.1"
    db_port: int = 3306
    db_name: str = "agentic_ai"
    db_user: str = "agentic_user"

    db_password: SecretStr = SecretStr("")

    # LLM Settings
    llm_provider: Literal[
        "ollama",
        "openai_compatible"
    ] = "ollama"

    llm_base_url: str = "http://localhost:11434"

    llm_model: str = "llama3.1:8b"

    llm_api_key: SecretStr = SecretStr("")

    # Upload Settings
    max_upload_mb: int = Field(
        default=20,
        gt=0
    )

    # Storage Directories
    upload_dir: Path = BASE_DIR / "uploaded_documents"

    vector_dir: Path = BASE_DIR / "vector_store"

    log_dir: Path = BASE_DIR / "logs"


# Cached Settings
@lru_cache
def get_settings() -> Settings:

    """Return cached application settings."""

    return Settings()
