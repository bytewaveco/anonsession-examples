# AnonSession + Vite React SPA & API Backend

React SPA built with Vite talking to a separate Node API backend (`server/index.ts`) via Vite's dev proxy, showing `anonsession/client` + `anonsession/server` local JWKS verification, `onPromote`/`onMerge` claims, and webhook verification.

## Quickstart

1. Add `http://localhost:5173` to your project's **Allowed origins** at [anonsession.com/dashboard](https://anonsession.com/dashboard/) (or create a no-account guest project via `https://anonsession.com/mcp/guest`).
2. Copy `.env.example` to `.env` and fill in your keys.
3. Run both the API (`:3001`) and Vite SPA (`:5173`):
   ```bash
   npm install
   npm run dev
   ```
