# AnonSession Examples

Official showcase templates for [AnonSession](https://anonsession.com) — anonymous guest sessions (`prn_...`), local zero-hop JWKS verification (`ES256`, `RS256`, `ML-DSA-44`/`ML-DSA-65`), progressive account upgrades (`onPromote` / `onMerge`), and signed webhook verification alongside WorkOS, Clerk, Auth0, Auth.js, Better Auth, Supabase, or no auth.

| Showcase | Directory | Deploy | Quick scaffold |
| :--- | :--- | :--- | :--- |
| **Next.js 15 App Router** | [`nextjs/`](nextjs/) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbytewaveco%2Fanonsession-examples%2Ftree%2Fmain%2Fnextjs&env=NEXT_PUBLIC_ANONSESSION_PK,ANONSESSION_PROJECT_ID,ANONSESSION_SECRET_KEY) | `npx degit bytewaveco/anonsession-examples/nextjs my-app` |
| **Nuxt 4 (Cloudflare Workers)** | [`nuxt/`](nuxt/) | [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bytewaveco/anonsession-examples/tree/main/nuxt) | `npx degit bytewaveco/anonsession-examples/nuxt my-app` |
| **TanStack Start** | [`tanstack-start/`](tanstack-start/) | Full-stack Vite + React server routes | `npx degit bytewaveco/anonsession-examples/tanstack-start my-app` |
| **Vite + React SPA + API Backend** | [`vite-react/`](vite-react/) | Decoupled SPA (`:5173`) + Node API (`:3001`) | `npx degit bytewaveco/anonsession-examples/vite-react my-app` |
| **Hono on Cloudflare Workers** | [`hono-cloudflare/`](hono-cloudflare/) | [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bytewaveco/anonsession-examples/tree/main/hono-cloudflare) | `npx degit bytewaveco/anonsession-examples/hono-cloudflare my-app` |
| **SvelteKit** | [`sveltekit/`](sveltekit/) | SvelteKit 3 server routes on Node | `npx degit bytewaveco/anonsession-examples/sveltekit my-app` |
| **Astro** | [`astro/`](astro/) | Astro server routes, no UI framework | `npx degit bytewaveco/anonsession-examples/astro my-app` |
| **Expo (iOS, Android, web)** | [`expo/`](expo/) | Expo Router API routes + SecureStore | `npx degit bytewaveco/anonsession-examples/expo my-app` |
| **AI SDK chat** | [`ai-sdk/`](ai-sdk/) | Next.js 16 + AI SDK 7, chats kept after sign-up | `npx degit bytewaveco/anonsession-examples/ai-sdk my-app` |
| **Python FastAPI** | [`fastapi/`](fastapi/) | Async Python SDK (`anonsession` PyPI) | `npx degit bytewaveco/anonsession-examples/fastapi my-app` |

## Links

- Documentation: https://anonsession.com/docs/
- Remote MCP & no-account Guest MCP (`https://anonsession.com/mcp/guest`): https://anonsession.com/mcp/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official Agent Plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
