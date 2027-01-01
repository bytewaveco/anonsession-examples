# AnonSession + AI SDK

An AI chat people can use before they sign up, built with the [AI SDK](https://ai-sdk.dev) 7, Next.js 16 and [AnonSession](https://anonsession.com). Each chat belongs to a guest ID (`prn_...`). When the guest signs in, the conversation comes with them.

## Quickstart

1. **Create a project** in the [AnonSession dashboard](https://anonsession.com/dashboard/) and add `http://localhost:3000` to **Allowed origins**. Or ask your coding agent to create a guest project through `https://anonsession.com/mcp/guest`. No account is needed.
2. **Add your keys:**
   ```bash
   cp .env.example .env.local
   ```
3. **Install and run:**
   ```bash
   npm install
   npm run dev
   ```
4. **Try it** at `http://localhost:3000`:
   - Send a message as a guest. Reload and the chat is still there.
   - Send five messages. The sixth asks you to sign in.
   - Sign in as `alice`. The guest is **promoted**: the ID stays the same, the chat stays open and the limit lifts.
   - Sign out, start a chat as a new guest, and sign in as `alice` again. The guest is **merged** and `onMerge` moves the new chat into Alice's account.

You also need an [AI Gateway](https://vercel.com/docs/ai-gateway) key in `AI_GATEWAY_API_KEY`. To use another model, change `MODEL` in `src/app/api/chat/route.ts`.

## How it works

- `/api/chat` resolves the guest or account, checks that they own the chat, then streams the reply.
- The browser sends only the new message. The server loads the history, so a guest cannot edit it.
- Replies are saved by chat ID. A reply that finishes after sign-in still goes to the right owner, and a closed tab does not lose it.
- `GUEST_MESSAGE_LIMIT` caps each guest. A visitor can clear storage and start again, so also set a spend limit on your gateway key and choose a stricter **Abuse protection** setting for your AnonSession project.

## Use your auth provider

Replace `getSignedInAccount()` in `src/lib/auth.ts` with your provider's verified session (Clerk, WorkOS AuthKit, Auth.js, Better Auth or Supabase), and `src/lib/store.ts` with your database. The API routes stay the same.

## Links

- Documentation: https://anonsession.com/docs/
- Merging guest data: https://anonsession.com/docs/merge-guest-data/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official agent plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
