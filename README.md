# Northstar

**Change the model or the tool. The next agent reads the same brief, plan and decisions, and carries on.**

[![verify](https://github.com/ugurshelby/northstar/actions/workflows/verify.yml/badge.svg)](https://github.com/ugurshelby/northstar/actions/workflows/verify.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[<img src="docs/northstar.png" width="1280" height="640" alt="Long exposure of a night sky: trails named after coding agents circle a fixed pole star named Your project. Headline: Everything moves. Your project keeps its bearings.">](https://ugurshelby.github.io/northstar/)

Northstar gives a project a memory and a few firm rules that every coding agent follows. It works with Claude Code, Codex, Cursor, Antigravity, Copilot and anything else that reads `AGENTS.md`. Free and open source. [See it on the website](https://ugurshelby.github.io/northstar/).

## What it looks like

> **Monday, Claude Code:** The email text is written. Sending is not tested yet. Both are in the plan.
>
> **Tuesday, you, in Codex:** Carry on.
>
> **Codex:** The confirmation email works on the preview. I booked a seat with a test address and it arrived. Next is the waiting list.

An example, not a recording. The second agent knows where to start because the first one left it in `.work/PLAN.md`.

## Install

Needs **Node 18+** and **git**.

**Any agent:**

```bash
npx --yes --package github:ugurshelby/northstar northstar init path/to/your-project --plan
```

This previews an install or upgrade. After approval, replace `--plan` with `--yes` to apply (`--docs=local|git` and `--no-work` set how docs and `.work/` are handled, and `undo` reverts a first-time install). For machine-wide rules, preview with `global` and apply with `global --yes` after approval. For project setup, open the project in your agent and say **"install Northstar"**, in any language. It reads the project, asks a few plain questions and writes the rules.

**Claude Code plugin** (2.1.275 or later):

```
/plugin install northstar --marketplace ugurshelby/northstar
```

Then open your project and run `/northstar:install`. Later, `/northstar:status` tells you where the project stands, `/northstar:add` puts a feature in the brief and builds it, and `/northstar:ship` checks before a release. [All commands](https://github.com/ugurshelby/northstar/tree/main/commands).

After cloning on another machine, preview with `init <project> --plan`, then run `init <project> --yes` if you approve. Hooks and local files stay on the original machine. Copy local `AGENTS.md` and, if used, `.work/` to keep your project memory.

## What you get

- **Memory.** System docs, decisions and findings live in `docs/` (in git or local); the brief, live plan and daily logs live in `.work/` (optional with `--no-work`). Every session starts there. [Continuity](rules/continuity.md)
- **Proof.** "Done" comes with a check, a screenshot or a preview. [Quality](rules/quality.md)
- **Your limits.** You choose how much the agent does alone, from "check with me" to "run with it". Spending money, deleting user data and the first public launch always wait for you. [Setup](rules/setup.md)
- **Clean commits.** Local git hooks hold back agent files, tool credits and common secret files such as `.env`. [Publishing](rules/publishing.md), [security](rules/security.md)
- **Optional skills.** First-party skills (`northstar-design`, `northstar-orchestrator`, `northstar-appshot`) live in their own repositories and install only after your yes. [Skills](rules/skills.md)
- **The right model for the job.** A dated table says which model to try first, with its sources. [Routing table](models/ROUTING.md)

## Every model is good at different work

Two models got the same brief and the same reference picture:

| GPT-6.3 Astra | GPT-6.2 Sol |
| --- | --- |
| ![Pale round thermostat with warm light around its edge](https://raw.githubusercontent.com/ugurshelby/northstar/main/showcase/assets/thermostat-image-gpt-6.3-astra.png) | ![Cream thermostat with a tick ring, buttons and a thin orange rim](https://raw.githubusercontent.com/ugurshelby/northstar/main/showcase/assets/thermostat-image-gpt-6.2-sol.png) |
| Our first pick for building a screen from a picture. The owner rated this the best result of the task. | Sixth of seven here, but first at writing a data service in the same test. |

[Turn both dials on the website](https://ugurshelby.github.io/northstar/#models) · [Test conditions](https://github.com/ugurshelby/northstar/blob/main/showcase/README.md). One run each, and Astra's was not judged blind. This compares models, not the effect of Northstar.

## What it adds to a project

```
your-project/
├─ AGENTS.md, CLAUDE.md, GEMINI.md      rules for every agent
├─ .agents/skills/northstar/            the project's own copy and its settings
├─ .claude/                             a reviewer with fresh eyes, session check
├─ docs/                                system notes, decisions, findings (in git or local)
└─ .work/                               brief, live plan, daily logs, open questions, security notes (optional)
```

Rule files and `.work/` stay on your machine, out of git; you choose whether `docs/` goes into git or stays local. A `.gitignore` or `AGENTS.md` your team already keeps in git stays there, and a tracked `.gitignore` is never modified.

## Questions

**Will it change my code?** Installing touches rule files, ignore rules, hooks and local agent settings. It prints a plan first, can be undone after a first-time install, and never changes your app's code, rewrites git history or pushes.

**Does it update itself?** No. About once a day, at session start, it asks this repository for a newer release and tells you. Nothing installs without your yes. Set `policies.updates` to `off` in the project's `state.json` to stop the check.

**Does it send anything anywhere?** No. That check and the download are the only times the script goes online, and it has no dependencies.

**Can I use it on a half-built project?** Yes. Existing rule files are read first, and none is deleted without your yes.

## Contributing

Ideas and fixes are welcome: [CONTRIBUTING.md](https://github.com/ugurshelby/northstar/blob/main/CONTRIBUTING.md). Report security issues as described in [SECURITY.md](https://github.com/ugurshelby/northstar/blob/main/SECURITY.md). How releases are researched and checked: [MAINTENANCE.md](https://github.com/ugurshelby/northstar/blob/main/MAINTENANCE.md).

[MIT](LICENSE)
