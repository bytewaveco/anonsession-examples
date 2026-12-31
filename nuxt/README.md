# AnonSession + Nuxt 4 Starter (Cloudflare Workers Ready)

Try-before-signup guest drafts wired with [AnonSession](https://anonsession.com) (`anonsession/client` + `anonsession/server`), local zero-hop JWKS verification, idempotent `onPromote` / `onMerge` ownership transfers, and HMAC-SHA256 webhook verification on Nuxt 4 + Nitro.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bytewaveco/anonsession-examples/tree/main/nuxt)

## Quickstart

1. **Create a project** at [anonsession.com/dashboard](https://anonsession.com/dashboard/) (or let your coding agent create a claimable guest project with no account via `https://anonsession.com/mcp/guest`) and add `http://localhost:3000` to **Allowed origins**.
2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
3. **Install and run:**
   ```bash
   npm install
   npm run dev
   ```
4. **Deploy to Cloudflare Workers:**
   ```bash
   NITRO_PRESET=cloudflare_module npm run build
   npx wrangler deploy
   ```

## Swap in your auth provider

Replace `getSignedInAccount()` in `server/utils/auth.ts` with your real auth provider session lookup (`nuxt-auth-utils`, WorkOS, Clerk, Auth0, Better Auth, Supabase, etc.) and replace `server/utils/store.ts` with your database (Postgres, Cloudflare D1, Drizzle, etc.).

## Links

- Documentation: https://anonsession.com/docs/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official Agent Plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
