# Northstar

**One skill that keeps every project, and every coding agent you use, working by the same current rules.**

[![verify](https://github.com/ugurshelby/northstar/actions/workflows/verify.yml/badge.svg)](https://github.com/ugurshelby/northstar/actions/workflows/verify.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<img src="docs/northstar.png" width="1280" height="640" alt="Long exposure of a night sky: trails named after coding agents circle a fixed pole star named Your project. Headline: Everything moves. Your project keeps its bearings.">

Coding with AI agents means keeping up: a new model every few weeks, a new skill every day, and a fresh session that has forgotten yesterday's decisions. Northstar does the keeping up. Install it once in a project. It learns the project, gives your agent clear rules and a memory, and then updates itself as the field moves.

Works with Claude Code, Codex, Cursor, Antigravity, Copilot and anything else that reads `AGENTS.md`. Free and open source.

[Quick start](#quick-start) · [How it stays current](#how-it-stays-current) · [Evidence](#evidence) · [FAQ](#faq)

## Why use it

| Without it | With Northstar |
|---|---|
| Every new session starts from zero | The agent opens with your brief, plan and past decisions |
| "Done" means the agent says so | "Done" comes with a check, a screenshot or a preview |
| You guess which model suits which job | A [dated table](models/ROUTING.md) says where to start, and links the evidence |
| Good lessons stay in the project that learned them | A lesson from one project can reach all of them |
| You follow the news and rewrite your rules | Checked updates arrive by themselves; big ones ask first |
| Agent files, tool credits and secrets slip into git | They stay on your machine, held back by local git hooks |

You decide how much the agent does alone, from "check with me" to "run with it". Spending money, deleting data and going public always need you.

## Evidence

Northstar's first blind evaluation produced **49 outputs across seven models**. It covered writing, an interactive thermostat and a Formula 1 data service. Here are two thermostat outputs from the same written brief.

| GPT-6.2 Astra | Claude Opus 5.5 |
| --- | --- |
| ![Light thermostat with a dark dial and orange temperature ticks](https://raw.githubusercontent.com/ugurshelby/northstar/main/showcase/assets/thermostat-gpt-6.2-astra.png) | ![Dark thermostat with an illuminated orange dial](https://raw.githubusercontent.com/ugurshelby/northstar/main/showcase/assets/thermostat-opus-5.5.png) |
| Led blind judging for design and minimalism. | Led for physical feel and interaction, and for smoothness and mobile use. |

[Thermostat test conditions](https://github.com/ugurshelby/northstar/blob/main/showcase/README.md) · [Evaluation method and findings](references/14-model-routing.md#3-what-the-v1-benchmark-showed)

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
3. **Stay current.** New releases reach the project without a reinstall and never overwrite your project's own rules.

## How it stays current

```mermaid
flowchart LR
  R[Weekly research<br/>models, tools, skills] --> C[Claims checked<br/>at the source]
  P[Lessons from<br/>your projects] --> C
  C --> T[Tagged release]
  T --> A[Every project<br/>updates at session start]
  A --> P
```

- **Small releases install themselves.** At session start the project checks for a tagged release, about once a day. It downloads only from this repository.
- **Big ones ask.** Anything that changes how you and the agent work together waits for your yes.
- **Your projects teach it.** When an agent finds something that would help elsewhere, it offers to share it. Names, paths, addresses and secrets are checked for before anything leaves the project, and it goes to a folder on your own machine.
- **Your call.** Set `policies.updates` to `notify` or `off` in the project's `state.json`.

Skills that hand work to other models can read the same table from `~/.northstar/master/models/ROUTING.md`.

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
| `/northstar:update` | Update this project's copy to the latest release |
| `/northstar:share` | Offer something this project learned to Northstar |
| `/northstar:appshot` | Create store, README, social and ad images from real product screenshots |
| `/northstar:signature-ui` | Add tactile buttons, a lit column chart, sliding toggles, image archives, a soft lit background and progressive blur in the project's own style |

On older Claude Code versions: `/plugin marketplace add ugurshelby/northstar`, then `/plugin install northstar@northstar`.

### Any agent

```bash
npx --yes --package github:ugurshelby/northstar northstar init path/to/your-project
```

Or clone this repository and run:

```bash
node scripts/cli.mjs init path/to/your-project
```

The same command upgrades an older Northstar install. Then open the project in your coding agent and say **"install Northstar"**, in any language. Use a model qualified for the setup under the [operating model](references/01-operating-model.md). Assign later work by scope and task fit.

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

```
SKILL.md        entry point: picks install, operate or update mode
references/     the rules, one topic per file (01-15)
workflows/      install, operate, update
catalog/        vetted external skills: links, install and fit notes
models/         which model for which job, profiles and session rules
security/       rule reference with IDs, and a checklist
stacks/         notes for Next.js + Supabase + Vercel, Vite SPA, Electron, Python
design/         selection guide and design library
templates/      files the install writes into a project
skills/         first-party skills: appshot (store, README, social and ad images), signature-ui (interface patterns)
scripts/        cli.mjs: init, sync, propose, repair, verify
showcase/       real outputs with their test conditions
docs/           the project page
commands/       Claude Code plugin owner commands
hooks/          Claude Code plugin session-start check
.claude-plugin/ plugin manifest and marketplace entry
```

## FAQ

**Does it work with my agent?** Anything that reads `AGENTS.md` works. Claude Code also gets subagents and skill links; Antigravity and Gemini get pointer files.

**Will it change my code?** Installing touches rule files, ignore rules and hooks only. It never changes application behavior, rewrites git history or pushes on its own.

**Does it send anything anywhere?** No. The CLI has no dependencies. It goes online for one thing: asking this repository for a newer release and downloading it. Turn that off with `policies.updates: "off"`. Third-party skills are fetched only after you approve them, from the commit that was checked.

**Can I use it on a half-built project?** That is the main case. Older rule files, runbooks and vendored libraries are absorbed into one system, and the leftovers are removed.

## Contributing

Ideas, skill suggestions and fixes are welcome: see [CONTRIBUTING.md](https://github.com/ugurshelby/northstar/blob/main/CONTRIBUTING.md). Report security issues privately as described in [SECURITY.md](https://github.com/ugurshelby/northstar/blob/main/SECURITY.md).

How releases are researched, checked and published: [MAINTENANCE.md](https://github.com/ugurshelby/northstar/blob/main/MAINTENANCE.md).

## License

[MIT](LICENSE)
