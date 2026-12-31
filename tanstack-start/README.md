# AnonSession + TanStack Start Starter

Full-stack TanStack Start showcase using file-based `server.handlers` API routes (`/api/drafts`, `/api/claim-guest`, `/api/webhooks/anonsession`) with `anonsession/client` + `anonsession/server` local JWKS verification and `onPromote`/`onMerge` claims.

## Quickstart

1. Add `http://localhost:3000` to **Allowed origins** at [anonsession.com/dashboard](https://anonsession.com/dashboard/).
2. Copy `.env.example` to `.env` and fill in your keys.
3. Install and run:
   ```bash
   npm install
   npm run dev
   ```
