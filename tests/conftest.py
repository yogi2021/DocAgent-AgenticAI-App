
"""DocAgent - Pytest Configuration."""

import os


# Test environment configuration
os.environ.setdefault(
    "SECRET_KEY",
    "test-only-" + "x" * 40
)

os.environ.setdefault(
    "APP_ENV",
    "test"
)

os.environ.setdefault(
    "LOG_LEVEL",
    "WARNING"
)
