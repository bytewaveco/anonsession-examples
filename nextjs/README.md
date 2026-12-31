# AnonSession + Next.js App Router Starter

Try-before-signup guest drafts wired with [AnonSession](https://anonsession.com) (`anonsession/client` + `anonsession/server`), local zero-hop JWKS verification, idempotent `onPromote` / `onMerge` ownership transfers, and HMAC-SHA256 webhook handling.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbytewaveco%2Fanonsession-examples%2Ftree%2Fmain%2Fnextjs&env=NEXT_PUBLIC_ANONSESSION_PK,ANONSESSION_PROJECT_ID,ANONSESSION_SECRET_KEY)

## Quickstart

1. **Create a project** at [anonsession.com/dashboard](https://anonsession.com/dashboard/) (or let your coding agent create a claimable guest project with no account via `https://anonsession.com/mcp/guest`) and add `http://localhost:3000` to **Allowed origins**.
2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
3. **Install and run:**
   ```bash
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000`:
   - Save drafts immediately as a guest (`prn_...`).
   - Sign in as `alice` to **promote** the guest session (same `prn_...`, zero rows moved).
   - Sign out, create another draft as a new guest, and sign back in as `alice` to see **`onMerge`** move the new guest's draft into Alice's account.

## Swap in your auth provider

Replace `getSignedInAccount()` in `src/lib/auth.ts` with your real server session lookup (WorkOS AuthKit, Clerk, Auth.js, Better Auth, Auth0, Supabase, etc.) and replace `src/lib/store.ts` with your database. Your AnonSession routes (`/api/drafts`, `/api/claim-guest`, `/api/webhooks/anonsession`) stay unchanged.

## Links

- Documentation: https://anonsession.com/docs/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official Agent Plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
