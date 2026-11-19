# Workflow: planning, specs, TDD, debugging, review

Northstar already sets the operating model: instruction order, autonomy levels, plans, logs, quality gates. Most collections below ship a complete operating model of their own. Install **single skills** that add a technique Northstar does not spell out. Do not install a whole framework next to Northstar: two planning systems in one project means the agent follows neither.

All entries checked 2026-11-17. Install with `npx skills add <repo>@<commit> --skill <name> -a <agent> -y` (see [README](README.md)).

---

### obra/superpowers
[github.com/obra/superpowers](https://github.com/obra/superpowers) · MIT · ~319k stars · commit `22f0b463e7a5`

- **What:** a full development methodology as skills: brainstorming, plan writing and execution, TDD, systematic debugging, code review, git worktrees, verification before completion.
- **Suggest:**
  - `test-driven-development` and `systematic-debugging` for any project with real logic.
  - `verification-before-completion` for every project; it backs Northstar's "done means measured".
  - `using-git-worktrees` when the owner runs several agents in parallel.
- **Status:** `scanned` for the four skills above. `systematic-debugging` bundles two helper scripts; no network or remote code.
- **Fit:** do not install `brainstorming`, `writing-plans`, `executing-plans` or `using-superpowers`. They replace Northstar's planning flow and add their own approval steps, and `brainstorming` also runs a local web server for visual mock-ups. Northstar's autonomy level decides when the owner is asked.

### addyosmani/agent-skills
[github.com/addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) · MIT · ~119k stars · commit `39b723ceebf8`

- **What:** about 25 engineering-lifecycle skills.
- **Suggest:**
  - `interview-me` when the owner's brief is still vague. It asks one question at a time until the goal is clear; use it to fill the Northstar brief.
  - `idea-refine` at the idea phase.
  - `spec-driven-development` for large features.
  - `code-simplification` for codebases that grew messy.
  - `observability-and-instrumentation` and `shipping-and-launch` at the launch phase.
  - `browser-testing-with-devtools` when a Chrome DevTools MCP server is connected.
- **Status:** `scanned` for these skills plus `test-driven-development`.
- **Fit:**
  - Choose one TDD skill per project: this one or the superpowers one.
  - `planning-and-task-breakdown` and `git-workflow-and-versioning` overlap Northstar's own rules; skip them.
  - `interview-me` asks many questions. At the "autonomous" level, use it only during install.

### mattpocock/skills
[github.com/mattpocock/skills](https://github.com/mattpocock/skills) · MIT · ~327k stars · commit `5863806dd4e1`

- **What:** a working engineer's personal skill set.
- **Suggest:**
  - `grill-me` (a short, relentless interview) when a plan needs challenging and the autonomy level allows questions.
  - `improve-codebase-architecture` for adopted, half-built projects; it produces an HTML report and then discusses the option the owner picks.
  - `domain-modeling` for data-heavy products; it writes a glossary and decision records.
- **Status:** `scanned` for `grill-me`, `to-spec`, `improve-codebase-architecture`, `domain-modeling` and `tdd`. `diagnosing-bugs` bundles a script that has not been scanned yet.
- **Fit:**
  - `to-spec` publishes to the project's issue tracker. Under Northstar, specs go to `.work/` unless the owner wants issues; write that override in `AGENTS.md`.
  - `domain-modeling` writes decision records; point it at `.work/DECISIONS.md`.
  - Skip `handoff`, `claude-handoff`, `software-factory` and `setup-*`; they overlap Northstar.

### JuliusBrussee/caveman
[github.com/JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) · Apache-2.0 · ~121k stars · commit `9b243662ff98`

- **What:** cuts token use by making the agent write in compressed, terse language.
- **Suggest:** only for cost-sensitive owners, and only for agent-internal work (exploration, scout reports).
- **Status:** `scanned` (`caveman`).
- **Fit:** it conflicts with Northstar's owner voice. Override in `AGENTS.md`: never for messages to the owner, public docs or commit messages.

### anthropics/skills: `skill-creator`, `mcp-builder`
[github.com/anthropics/skills](https://github.com/anthropics/skills) · license per skill folder · ~197k stars · commit `e4bb5d960d87`

- **What:** `skill-creator` writes, tests and tunes new skills. `mcp-builder` guides building an MCP server.
- **Suggest:**
  - `skill-creator` when a project needs its own reusable skill (for example the project design skill).
  - `mcp-builder` when the product exposes tools to AI agents.
- **Status:** `mcp-builder` is `scanned`; its evaluation script only calls example URLs. `skill-creator` is `listed`: it bundles about ten scripts for skill evaluations that are not scanned yet.
- **Install:** also available as a Claude Code plugin: `/plugin marketplace add anthropics/skills`.

---

## Avoid

### garrytan/gstack
[github.com/garrytan/gstack](https://github.com/garrytan/gstack) · MIT · ~142k stars · status: `avoid` (checked at `plan-ceo-review`, `qa`, `qa-only` and `review`)

A complete operating system of its own, not a set of standalone skills:
- each skill starts and ends by running gstack's own programs from a global install (`~/.claude/skills/gstack/bin`);
- it writes analytics and telemetry records, with consent and onboarding prompts managed by those programs;
- it brings its own planning, review and shipping flow.

Running it next to Northstar gives the project two operating systems. Owners who want gstack's way of working should use gstack instead of Northstar, not alongside it.
