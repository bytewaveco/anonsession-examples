# AnonSession + Hono on Cloudflare Workers

Edge-native Hono Worker running on Cloudflare Workers with local WebCrypto JWKS verification (`anonsession/server`), guest drafts, `onPromote`/`onMerge` claims, and signed webhook handling.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bytewaveco/anonsession-examples/tree/main/hono-cloudflare)

## Quickstart

1. Add `http://localhost:8787` (and your `*.workers.dev` URL) to **Allowed origins** at [anonsession.com/dashboard](https://anonsession.com/dashboard/).
2. Copy `.dev.vars.example` to `.dev.vars` and fill in your keys.
3. Run locally or deploy:
   ```bash
   npm install
   npm run dev
   # Deploy:
   npx wrangler secret put ANONSESSION_SECRET_KEY
   npm run deploy
   ```
