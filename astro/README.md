# AnonSession + Astro

Guest drafts that work before sign-up, built with Astro server routes and [AnonSession](https://anonsession.com). The page needs no UI framework. Guest tokens are verified on your server, and `onPromote` and `onMerge` keep the drafts when the guest signs in.

## Quickstart

1. **Create a project** in the [AnonSession dashboard](https://anonsession.com/dashboard/) and add `http://localhost:4321` to **Allowed origins**. Or ask your coding agent to create a guest project through `https://anonsession.com/mcp/guest`. No account is needed.
2. **Add your keys:**
   ```bash
   cp .env.example .env
   ```
3. **Install and run:**
   ```bash
   npm install
   npm run dev
   ```
4. **Try it** at `http://localhost:4321`:
   - Save a draft as a guest (`prn_...`). Reload and it is still there.
   - Sign in as `alice`. The guest is **promoted**: the ID stays the same and no rows move.
   - Sign out, save another draft as a new guest, and sign in as `alice` again. The guest is **merged** and `onMerge` moves the new draft into Alice's account.

## Production

This starter uses `@astrojs/node`. `npm run build` checks types and builds, then run `node --env-file=.env ./dist/server/entry.mjs`. Swap the adapter in `astro.config.mjs` to deploy to Vercel, Netlify or Cloudflare. The routes need server rendering, so keep `output: "server"`.

## Use your auth provider

Replace `getSignedInAccount()` in `src/lib/auth.ts` with your provider's verified session (Clerk, Auth.js, Better Auth, WorkOS or Supabase), and `src/lib/store.ts` with your database. The API routes stay the same.

## Links

- Documentation: https://anonsession.com/docs/
- Merging guest data: https://anonsession.com/docs/merge-guest-data/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official agent plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
