"""Logs to the console and to a rotating file."""
import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path


def setup_logging(level: str, log_dir: Path) -> None:
    log_dir.mkdir(parents=True, exist_ok=True)
    logging.basicConfig(
        level=level.upper(),
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
        handlers=[
            logging.StreamHandler(),
            RotatingFileHandler(log_dir / "app.log", maxBytes=2_000_000,
                                backupCount=3, encoding="utf-8"),
        ],
        force=True,
    )
