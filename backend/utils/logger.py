
"""DocAgent - Application Logging Configuration."""

import logging

from logging.handlers import RotatingFileHandler
from pathlib import Path


def setup_logging(
    level: str = "INFO",
    log_dir: Path = Path("logs")
) -> None:

    """
    Configure application logging.

    Logs are written to:
    1. Console
    2. Rotating log file

    Maximum file size: 2 MB
    Backup files: 3
    """

    # Create log directory if it does not exist
    log_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    # Validate logging level
    log_level = getattr(
        logging,
        level.upper(),
        logging.INFO
    )

    # Log format
    log_format = (
        "%(asctime)s "
        "%(levelname)s "
        "[%(name)s] "
        "%(message)s"
    )

    formatter = logging.Formatter(log_format)

    # Console Handler
    console_handler = logging.StreamHandler()

    console_handler.setFormatter(formatter)

    # Rotating File Handler
    file_handler = RotatingFileHandler(
        log_dir / "app.log",
        maxBytes=2_000_000,
        backupCount=3,
        encoding="utf-8"
    )

    file_handler.setFormatter(formatter)

    # Configure root logger
    logging.basicConfig(
        level=log_level,
        handlers=[
            console_handler,
            file_handler
        ],
        force=True
    )

    logging.getLogger(__name__).info(
        "DocAgent logging initialized successfully."
    )
