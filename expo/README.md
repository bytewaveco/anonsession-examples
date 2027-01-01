# AnonSession + Expo

Guest drafts that work before sign-up on iOS, Android and the web, built with Expo SDK 58, Expo Router API routes and [AnonSession](https://anonsession.com). The refresh token is kept in the Keychain or Keystore through `expo-secure-store`.

## Quickstart

1. **Create a project** in the [AnonSession dashboard](https://anonsession.com/dashboard/) and add `http://localhost:8081` to **Allowed origins**. Or ask your coding agent to create a guest project through `https://anonsession.com/mcp/guest`. No account is needed.
2. **Add your keys:**
   ```bash
   cp .env.example .env
   ```
3. **Install and run:**
   ```bash
   npm install
   npm start
   ```
4. **Try it** at `http://localhost:8081`, or press `i` or `a` for a simulator:
   - Save a draft as a guest (`prn_...`). Reload and it is still there.
   - Sign in as `alice`. The guest is **promoted**: the ID stays the same and no rows move.
   - Sign out, save another draft as a new guest, and sign in as `alice` again. The guest is **merged** and `onMerge` moves the new draft into Alice's account.

## How it works

- `src/app/api/*+api.ts` run on your server. The AnonSession secret key is never in the app bundle.
- `src/lib/crypto.ts` gives the client Web Crypto from `expo-crypto`, because React Native has none.
- On a physical device, `localhost` is the device itself. API routes work through the Expo dev server.
- For release builds, deploy the server output and set its URL as [`origin`](https://docs.expo.dev/router/web/api-routes/) for the `expo-router` plugin in `app.json`.

## Use your auth provider

Replace `getSignedInAccount()` in `src/lib/auth.ts` with your provider's verified session (Clerk, Auth0, WorkOS or Supabase), and `src/lib/store.ts` with your database. The API routes stay the same.

In `src/app/index.tsx`, replace the demo sign-in and sign-out with your provider's, and send its token from `authHeaders()` instead of `Demo <name>`. Your provider's SDK also keeps the user signed in between launches, which this demo does not.

## Links

- Documentation: https://anonsession.com/docs/
- Merging guest data: https://anonsession.com/docs/merge-guest-data/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official agent plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
