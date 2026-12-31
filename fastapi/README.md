# AnonSession + FastAPI Starter

Async Python FastAPI server using the official `anonsession` PyPI SDK (`create_async_anon_session`) for local JWKS verification, `resolve`, handoff claims with idempotent ownership merge, and signed webhook verification.

## Quickstart

1. Add `http://localhost:8000` to **Allowed origins** at [anonsession.com/dashboard](https://anonsession.com/dashboard/).
2. Install dependencies and set env vars from `.env.example`:
   ```bash
   python3 -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   export ANONSESSION_PK=pk_... ANONSESSION_PROJECT_ID=prj_... ANONSESSION_SECRET_KEY=sk_...
   uvicorn main:app --reload
   ```
3. Open `http://localhost:8000`.
