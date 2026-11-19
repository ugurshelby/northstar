# Stack: Next.js (App Router) + Supabase + Vercel

Also covers Next.js with Upstash, QStash, Sentry or a Vertex/LLM proxy. Copy the project-relevant lines into `AGENTS.md` → "Project rules" at install.

## Architecture
- Read the installed version's docs in `node_modules/next/dist/docs/` before changing framework behavior; major versions change conventions (for example Next 16 uses `proxy.ts` instead of `middleware.ts`).
- Server Components by default; `'use client'` only on the leaves that need state or browser APIs. Client files never import server modules (`lib/env.server.ts`, service-role clients).
- Data access in `lib/` modules, not inline in pages. One Supabase client factory for anon (browser and server) and one service-role factory that throws when its key is missing.
- One site-origin helper (for example `getSiteUrl()`); no second origin constant.
- Cron and webhook routes verify a secret or signature first (constant time, fail closed). Upstream APIs and cron endpoints are never called from the browser.
- Background work goes to QStash/cron routes or queues; route handlers stay short and stream long responses.

## Performance
- Cache at the right layer: `fetch` cache tags or `unstable_cache`/`use cache` with an explicit revalidate or tag, Redis only for cross-request state or rate limits.
- `next/image` with explicit sizes; `next/font` with subsets; dynamic import for heavy client components.
- Explicit column lists in Supabase queries, `.range()` pagination, indexes for every filter and sort path, RPCs for multi-step reads.
- Watch the client bundle: no server SDKs or large data files imported into client components.

## Security
- Supabase anon key is public by design; protection is RLS plus grants. Service-role key only on the server, never `NEXT_PUBLIC_`.
- RLS on every table in exposed schemas, with explicit `GRANT`/`REVOKE`. Review `SECURITY DEFINER` functions for ownership checks (`security/CHECKLIST.md` §2).
- Cookies through `request.cookies.get()` / `response.cookies.set({ httpOnly, secure, sameSite })`.
- CSP and security headers in one module; no wildcard CORS.
- Rate limits (Upstash) on auth, write and paid routes; daily spend caps on LLM routes.

## Gates
- typecheck: `npx tsc --noEmit` · lint: `npx eslint <files>` · test: `npx vitest related --run <files>` (fast)
- full test and `next build`: CI and the Vercel preview on a `wip/<topic>` branch when they take longer than about a minute.
- Never run two `next build` processes at once.

## Tooling notes
- Supabase MCP or CLI: reads, advisors and logs freely; schema changes only through migrations (`references/09-migrations.md`).
- Vercel MCP or CLI: reads and build logs; no env, domain or project changes without the owner.
