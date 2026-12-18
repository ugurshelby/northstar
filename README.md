# Northstar

**A workflow kit for AI coding agents.**

[![verify](https://github.com/ugurshelby/northstar/actions/workflows/verify.yml/badge.svg)](https://github.com/ugurshelby/northstar/actions/workflows/verify.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

Install Northstar into a new or existing codebase. It gives your agent a project brief, persistent rules, and checks it must run before reporting a task complete. You choose which decisions the agent can make and how technical its updates should be.

Use it with Claude Code, Codex, Cursor, Antigravity, Copilot, or another tool that reads `AGENTS.md`. It is built for solo builders and teams who want their decisions, tests and handoffs to survive a new agent session.

[Quick start](#quick-start) · [Benchmarks](#benchmarks) · [Contributing](#contributing)

## What Northstar adds

- **Rules that survive the next session.** Installation discovers the project's stack and commands, then writes project-specific `AGENTS.md` rules and a local brief, plan and decision log.
- **Proof with every delivery.** The agent reports what changed and cites the checks that ran, a screenshot or a working preview. The project's phase sets the required level of testing and review.
- **A catalog of external skills.** Entries explain where a skill fits, its license and how far it has been reviewed. Northstar records approved installations at specific revisions.
- **Design and model guidance.** Use the design library for project UI rules. Load short session rules for the model in use and consult the dated evidence when selecting a model. [Design guide](design/GUIDE.md) · [Model profiles](models/README.md)

## Benchmarks

Northstar's first blind evaluation produced **49 outputs across seven models**. It covered writing, an interactive thermostat and a Formula 1 data service. Here are two thermostat outputs from the same written brief.

| GPT-6.2 Astra | Claude Opus 5.5 |
| --- | --- |
| ![Light thermostat with a dark dial and orange temperature ticks](https://raw.githubusercontent.com/ugurshelby/northstar/main/modules/showcase-arena/assets/thermostat-gpt-6.2-astra.png) | ![Dark thermostat with an illuminated orange dial](https://raw.githubusercontent.com/ugurshelby/northstar/main/modules/showcase-arena/assets/thermostat-opus-5.5.png) |
| Led blind judging for design and minimalism. | Led for physical feel and interaction, and for smoothness and mobile use. |

[Thermostat test conditions](https://github.com/ugurshelby/northstar/blob/main/modules/showcase-arena/README.md) · [Evaluation method and findings](references/14-model-routing.md#3-what-the-v1-benchmark-showed)

## How it works

```mermaid
flowchart LR
  A[You: goal and brief] --> B[Install: reads the code,<br/>asks a few plain questions]
  B --> C[Rules, brief, phase,<br/>autonomy, security tier]
  C --> D[Every session:<br/>plan, build, check]
  D --> E[Report: result, proof,<br/>what needs you, next]
  E --> A
```

1. **Install once.** The agent inventories the project, absorbs any older rule files, writes `AGENTS.md` with the project's real commands and structure, sets up local git hooks and ignore rules, and asks you a handful of questions in your language: what you are building, how independent it should be, how technical the conversation may get.
2. **Operate every session.** The agent reads the brief and the plan, works in small verified steps, keeps docs and logs current, and cleans up after itself.
3. **Update in place.** A newer Northstar is applied as a diff to the project's copy, never as a reinstall.

## What a session feels like

> **You:** Add a waitlist to the landing page.
>
> **Agent:** Added to the brief as a must: "done when a visitor can join with their email and gets a confirmation." About half a day. Starting now.
>
> …
>
> **Agent:** The waitlist works on the preview. Proof: the preview link, and I joined with a test address and received the confirmation. Needs you: the email service's free plan covers us for now; I recommend staying on it until we have real traffic. Next: the pricing section.

See the [owner controls](references/12-owner-layer.md), [project phases](references/13-phases.md), [quality rules](references/07-quality-gates.md) and [skill catalog](catalog/README.md) for the full rules.

## Quick start

Needs **Node 18+** and **git**. (Installing third-party skills through the `npx skills` CLI needs Node 22.20+. Northstar's built-in `appshot` skill needs **Node 22+** and a Chromium-based browser: Chrome, Chromium or Edge.)

### Claude Code plugin

Inside Claude Code (2.1.275 or later):

```
/plugin install northstar --marketplace ugurshelby/northstar
```

Then open your project and run `/northstar:install`. The plugin adds owner commands and a session-start check that spots missing hooks and new versions:

| Command | What it does |
|---|---|
| `/northstar:install` | Set up Northstar in this project |
| `/northstar:status` | Where the project stands, in plain words |
| `/northstar:add <what you want>` | Put a feature in the brief and build it |
| `/northstar:ship` | Go/no-go check, then release |
| `/northstar:autonomy [level]` | Show or change how independently the agent works |
| `/northstar:skills` | Propose skills that would help this project |
| `/northstar:checkup` | Routine check and clean-up |
| `/northstar:update` | Update this project's copy to the plugin's version |
| `/northstar:appshot` | Create store, README, social and ad images from real product screenshots |

On older Claude Code versions: `/plugin marketplace add ugurshelby/northstar`, then `/plugin install northstar@northstar`.

### Any agent

```bash
npx --yes --package github:ugurshelby/northstar northstar init path/to/your-project
```

Or clone this repository and run:

```bash
node scripts/cli.mjs init path/to/your-project
```

Then open the project in your coding agent and say **"install Northstar"**, in any language. Use a model qualified for the setup under the [operating model](references/01-operating-model.md). Assign later work by scope and task fit.

After cloning an installed project on another machine (ignore rules and hooks are local by design):

```bash
node .agents/skills/northstar/scripts/cli.mjs repair
```

Check an installed project, or this repository itself:

```bash
node .agents/skills/northstar/scripts/cli.mjs verify
node scripts/cli.mjs verify --skill
```

## What it adds to a project

```
your-project/
├─ AGENTS.md, CLAUDE.md, GEMINI.md      rules for every agent
├─ .agents/skills/northstar/            the project's own copy and its state.json
├─ .agents/skills/<project>-design/     the project's design language (UI projects)
├─ .claude/agents/                      scout, architect, pm and critic subagents
└─ .work/                               brief, plan, decisions, open questions, quality, logs, security notes
```

None of it is committed. Your repository keeps only your product.

## Repository map

The [module map](https://github.com/ugurshelby/northstar/blob/main/modules/README.md) links the rules, research and examples. The [project directory map](https://github.com/ugurshelby/northstar/blob/main/PROJECT-MAP.md) lists source files in Turkish.

```
SKILL.md        entry point: picks install, operate or update mode
references/     the rules, one topic per file (01-14)
workflows/      install, operate, update
catalog/        vetted external skills: links, install and fit notes
models/         dated model profiles and session rules
security/       rule reference with IDs, and a checklist
stacks/         notes for Next.js + Supabase + Vercel, Vite SPA, Electron, Python
design/         selection guide and design library
templates/      files the install writes into a project
skills/         first-party skills: appshot (store, README, social and ad images)
scripts/        cli.mjs: init, repair, link-skills, untrack, verify, session-check
commands/       Claude Code plugin owner commands
hooks/          Claude Code plugin session-start check
.claude-plugin/ plugin manifest and marketplace entry
```

## FAQ

**Does it work with my agent?** Anything that reads `AGENTS.md` works. Claude Code also gets subagents and skill links; Antigravity and Gemini get pointer files.

**Will it change my code?** Installing touches rule files, ignore rules and hooks only. It never changes application behavior, rewrites git history or pushes on its own.

**Does it send anything anywhere?** The CLI has no dependencies and makes no network calls. Third-party skills are fetched only after you approve them, from the commit that was checked.

**Can I use it on a half-built project?** That is the main case. Older rule files, runbooks and vendored libraries are absorbed into one system, and the leftovers are removed.

## Contributing

Ideas, skill suggestions and fixes are welcome: see [CONTRIBUTING.md](https://github.com/ugurshelby/northstar/blob/main/CONTRIBUTING.md). Report security issues privately as described in [SECURITY.md](https://github.com/ugurshelby/northstar/blob/main/SECURITY.md).

The [maintenance plan](https://github.com/ugurshelby/northstar/blob/main/MAINTENANCE.md) describes the planned pipeline from Grok Bot research to source-checked pull requests and automatic merge after CI.

## License

[MIT](LICENSE)
