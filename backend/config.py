"""All settings, read once from environment variables / .env."""
from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BASE_DIR / ".env", extra="ignore")

    app_name: str = "Agentic AI App"
    app_env: Literal["development", "production", "test"] = "development"
    log_level: str = "INFO"
    secret_key: SecretStr = Field(min_length=32)  # no default: fail fast

    db_host: str = "127.0.0.1"
    db_port: int = 3306
    db_name: str = "agentic_ai"
    db_user: str = "agentic_user"
    db_password: SecretStr = SecretStr("")

    llm_provider: Literal["ollama", "openai_compatible"] = "ollama"
    llm_base_url: str = "http://localhost:11434"
    llm_model: str = "llama3.1:8b"
    llm_api_key: SecretStr = SecretStr("")

    max_upload_mb: int = Field(20, gt=0)

    upload_dir: Path = BASE_DIR / "uploaded_documents"
    vector_dir: Path = BASE_DIR / "vector_store"
    log_dir: Path = BASE_DIR / "logs"


@lru_cache
def get_settings() -> Settings:
    return Settings()
