# AnonSession Examples

Official showcase templates for [AnonSession](https://anonsession.com) — anonymous guest sessions (`prn_...`), local zero-hop JWKS verification (`ES256`, `RS256`, `ML-DSA-44`/`ML-DSA-65`), and progressive account upgrades (`onPromote` / `onMerge`) alongside WorkOS, Clerk, Auth0, Auth.js, Better Auth, Supabase, or no auth.

Each showcase lives on its own standalone branch so you can clone, fork, or deploy it directly:

| Showcase | Branch | Deploy | Quick clone |
| :--- | :--- | :--- | :--- |
| **Next.js 15 App Router** | [`nextjs`](https://github.com/bytewaveco/anonsession-examples/tree/nextjs) | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fbytewaveco%2Fanonsession-examples%2Ftree%2Fnextjs&env=NEXT_PUBLIC_ANONSESSION_PK,ANONSESSION_PROJECT_ID,ANONSESSION_SECRET_KEY) | `git clone -b nextjs --single-branch https://github.com/bytewaveco/anonsession-examples.git` |
| **Nuxt 4 (Cloudflare Workers ready)** | [`nuxt`](https://github.com/bytewaveco/anonsession-examples/tree/nuxt) | [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bytewaveco/anonsession-examples/tree/nuxt) | `git clone -b nuxt --single-branch https://github.com/bytewaveco/anonsession-examples.git` |

## Links

- Documentation: https://anonsession.com/docs/
- Remote MCP & no-account Guest MCP: https://anonsession.com/mcp/
- Official SDKs (13 languages): https://github.com/bytewaveco/anonsession-sdk
- Official Agent Plugin (Claude Code, Grok Build, Codex): https://github.com/bytewaveco/anonsession-plugin
