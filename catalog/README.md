# Skill catalog

Northstar ships no third-party skills. This catalog points to them: what each one is for, when an agent should suggest it, how to install it, and how it fits Northstar's own rules. The agent reads the catalog for the project's type and phase, proposes a short list to the owner in plain language, and installs only what the owner approves.

## Files

| File | Covers |
|---|---|
| [bundles.md](bundles.md) | Start here: which skills go together for each kind of project and phase, and what the owner gains |
| [workflow.md](workflow.md) | Planning, specs, TDD, debugging, code review, context and token use |
| [design.md](design.md) | Visual direction, UI systems, brand and identity, motion and animation |
| [quality.md](quality.md) | Browser and end-to-end testing, web performance, accessibility, SEO basics |
| [security.md](security.md) | Security audits and static analysis |
| [platforms.md](platforms.md) | Frameworks, services and games: React/Next.js, Supabase, Stripe, email, Cloudflare, Sentry, mobile, infrastructure, pixel-art effects |
| [growth.md](growth.md) | Product management, marketing, copywriting, writing cleanup, SEO for growth |
| [directories.md](directories.md) | Curated lists for finding skills that are not in this catalog |

## Entry fields

Every entry gives: repository, license, what it does in one sentence, when to suggest it, how it fits Northstar, review status and the date it was last checked. Star counts are a snapshot and only a rough signal.

**Review status**
- `listed`: the repository was checked for license, activity and the list of skills it contains. The skill files have not been scanned yet. The agent reviews it (`references/11-skills.md` §7) before suggesting it.
- `scanned`: every named skill's `SKILL.md` was fetched at the commit shown. It and every script in its folder were checked for the red-flag patterns in §7 (remote code, secrets, hidden actions, permission bypass, telemetry, global installs), and each hit was read in context. Nothing blocking was found; anything worth knowing is in the notes. The agent still reads the `SKILL.md` before installing.
- `reviewed`: everything in the skill folder was read line by line by a maintainer.
- `avoid`: kept so agents stop suggesting it; the reason is written next to it.

**Commit:** the short commit an entry was checked at. Install pinned to that commit, or to a newer one only after reading the diff (`references/11-skills.md` §5).

## Installing

One installer works for most agents (Claude Code, Codex, Cursor, OpenCode and many more): the open `skills` CLI ([vercel-labs/skills](https://github.com/vercel-labs/skills), Node 22.20+).

```bash
npx skills add <owner>/<repo>                       # pick skills and agents interactively
npx skills add <owner>/<repo> --skill <name> -a claude-code
npx skills list | update | check | remove <name>
```

Installs go to the project by default (`.agents/skills/<name>`); `-g` installs for every project. Some repositories also publish a Claude Code plugin; their README gives the `/plugin` commands.

Northstar install rules:
1. Install single skills, not whole collections, unless the entry says otherwise.
2. A skill is a set of instructions for the agent. Read its `SKILL.md` before installing and tell the owner what it does and where it comes from.
3. Installed skills rank below the project rules and Northstar in the instruction order. A skill that contradicts them gets a short "Project overrides" note at the top of its project copy, or is not installed.
4. Record every installed skill in `state.json` with its source and the date. Remove it when the project no longer uses it.
5. Skill folders are local tooling: they stay out of the project's git history like every other agent file.

## Adding an entry

Open an issue with the "Skill suggestion" template: repository, what it does, which projects it helps, and why it is better than what the catalog already lists for that job.
