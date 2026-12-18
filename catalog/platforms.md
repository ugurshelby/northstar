# Platforms: frameworks and services

Official skills from the teams that build the tools. Suggest one only when the project uses that tool; the stack decides, not popularity. Northstar's `stacks/*.md` profiles stay the authority for architecture and security; these skills add current API details the agent may not know.

All entries checked 2026-11-17 unless an entry notes otherwise. "Scanned" lists the skills whose files were checked at the commit shown (see [README](README.md)).

| Repository | License | Stars | Commit | Suggest when the project uses | Scanned skills |
|---|---|---|---|---|---|
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | none at root | ~34k | `1a2c79d4e6c4` | React, Next.js, Vercel | `react-best-practices`, `composition-patterns`, `deploy-to-vercel` |
| [supabase/agent-skills](https://github.com/supabase/agent-skills) | MIT | ~3k | `c9be0e931b79` | Supabase or any Postgres | `supabase`, `supabase-postgres-best-practices` |
| [stripe/ai](https://github.com/stripe/ai) | MIT | ~2k | `2f0d00c931e7` | Stripe payments | `stripe-best-practices`, `upgrade-stripe` |
| [resend/resend-skills](https://github.com/resend/resend-skills) | MIT | ~0.2k | `0b003d3c4c7d` | Transactional email with Resend | `resend`, `email-best-practices`, `react-email` |
| [cloudflare/skills](https://github.com/cloudflare/skills) | Apache-2.0 | ~3k | `5108325eccea` | Cloudflare Workers, Durable Objects, R2 | `workers-best-practices`, `wrangler`, `web-perf` |
| [expo/skills](https://github.com/expo/skills) | MIT | ~4k | `dfdebcc6c4c1` | Expo / React Native apps | `expo-native-ui`, `expo-router`, `eas-app-stores`, `expo-upgrade` |
| [neondatabase/agent-skills](https://github.com/neondatabase/agent-skills) | Apache-2.0 | ~0.1k | | Neon Postgres | listed only |
| [better-auth/skills](https://github.com/better-auth/skills) | none | ~0.2k | | Better Auth | listed only |
| [callstackincubator/agent-skills](https://github.com/callstackincubator/agent-skills) | MIT | ~2k | | React Native without Expo, or performance work | listed only |
| [hashicorp/agent-skills](https://github.com/hashicorp/agent-skills) | MPL-2.0 | ~1k | | Terraform infrastructure | listed only |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | none | ~7k | | Programmatic video with Remotion | listed only |

Notes from the scan:
- **`deploy-to-vercel`** and **`eas-app-stores`** install their CLI globally (`vercel`, `eas-cli`). Say so in the proposal. Deploying to production stays an owner decision under Northstar's push policy.
- **`vercel-optimize`** reads Vercel metrics and usage data and bundles about 90 scripts. It is not scanned yet; suggest it only after review.
- **`expo-upgrade`** deletes `node_modules` and `.expo` as part of an upgrade. That is expected, and the agent says so before running it.
- **API keys in docs:** the Stripe and Resend skills mention API keys only to tell the agent to read them from environment variables. Northstar's secret rules still apply: never open `.env` files, and refer to secrets by name only.
- **Missing licenses:** rows with no license file are fine to install from the source and to link to, but no text may be copied into Northstar.
- **Remotion** has its own license terms for companies; point the owner to them before suggesting it for commercial work.
- **Paid services:** for Stripe, Resend, Sentry and similar, signing up and choosing a plan are owner decisions. The agent suggests; the owner decides.

## Games

### patch-gg/pixelfx: `pixelfx`
[github.com/patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) · MIT · commit `5294518ce7c7` · checked 2026-12-16 · status: `scanned`

- **What:** a library of 244 pixel-art effects and character animations written as code (fire, explosions, magic, weather, UI, pickups, hits with wind-up and freeze), plus a skill that drafts new ones in a render, look, refine loop. Effects play live in canvas or WebGL games or export as sprite sheets with Aseprite-style JSON for Godot, Unity, Phaser and most engines. Node 18, no runtime dependencies.
- **Suggest:** browser or 2D games, game jams, and any project that wants pixel-art juice (a coin sparkle, a hit effect, a loading animation in a retro UI).
- **Scan notes:**
  - The skill tells the agent to `git clone` the library next to the project; its tools then run with Node only.
  - Section 5 of its `SKILL.md` offers to publish the game on the publisher's platform (Patch) and, with the user's OK, to install that platform's CLI globally (`npm i -g`) or by piping a remote install script to the shell.
- **Fit (write these into `AGENTS.md` → "Skills" when installing):**
  - Section 5 does not apply: no publishing offers, no global CLI, no remote install scripts. Publishing a game anywhere is an owner decision made outside the skill.
  - The library checkout lives outside the project tree or under `.work/`; only the effect files the game actually uses are copied into the source, with the MIT notice.
  - Its `records/` renders and contact sheets are kitchen material, never committed.
  - Its rule against recreating a specific game's sprites, characters or logos stays in force.
