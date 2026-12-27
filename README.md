# Agentic AI App (Phase 1: setup)

Requires Python 3.11 or 3.12.

    python -m venv .venv
    source .venv/bin/activate        # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env             # Windows: copy .env.example .env
    python -c "import secrets; print(secrets.token_hex(32))"   # paste into SECRET_KEY
    python -m uvicorn backend.main:app --reload
    python -m pytest -q

API docs: http://127.0.0.1:8000/docs
Health:   GET /api/health
