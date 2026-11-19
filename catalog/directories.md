# Directories: finding skills not listed here

When a project needs something this catalog does not cover, the agent searches these sources. Every candidate it finds then goes through the same steps as a catalog entry: check the license, check recent activity, read the `SKILL.md`, tell the owner, and install only after the owner agrees.

Checked 2026-11-17.

| Source | What it is |
|---|---|
| [VoltAgent/awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills) (MIT, ~37k stars) | The largest curated index: 1000+ skills grouped by publisher (Anthropic, OpenAI, Vercel, Cloudflare, Stripe, Figma, Sentry and others) and by topic. Curated, not audited. |
| [vercel-labs/skills](https://github.com/vercel-labs/skills) (MIT, ~40k stars) | The `npx skills` installer. `npx skills find` searches the open skills directory at skills.sh. |
| [anthropics/skills](https://github.com/anthropics/skills) (~197k stars) | Anthropic's reference skills and the skill format template. |

Rules for anything found this way:
- **Prefer official sources.** A publisher's own skill (for example Stripe for Stripe) beats a community copy of it.
- **Check that it is alive.** Prefer a commit in the last six months. Treat an inactive repository as stale and skip it.
- **No copied text.** A skill without a license may be linked to and installed from its source, but its text is never copied into Northstar or into the project's public files.
- **Suggest it back.** A skill that proves useful across projects becomes a catalog suggestion (issue template "Skill suggestion").
