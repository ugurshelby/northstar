# Changelog

## 7.0.0 - 2027-01-02

Install now previews before writing, adds machine-wide rules and `undo`, splits durable system documentation (`docs/`) from `.work/` (which is now optional), and moves first-party skills into their own repositories.

- **Plan-first install and `undo`.** `init [project]` on a project without Northstar now prints a plan and writes nothing until `init --yes`; `--plan` always previews without writing. On an already installed project, `init` keeps updating without `--yes` so 6.x clients keep working. New `undo [project]` previews and `undo --yes` reverts the last first-time install, restoring changed existing files, removing unchanged created files, and keeping and naming edited ones. Rule, settings, memory and hook files never change unasked, on install or update.
- **Machine-wide rules (`global`).** `global` surveys Claude Code, Codex, Gemini/Antigravity and the presence of Cursor, Windsurf, Copilot and OpenCode without printing settings contents. `global --yes [--tools=claude,codex,gemini]` writes only the marked section (`templates/global.md`) for selected tools with existing folders, creating missing rule files, backing up existing ones to `~/.northstar/backup/<timestamp>/` and refusing symlinks. `global --undo [--yes]` removes or restores only the marked section.
- **Durable `docs/` and optional `.work/`.** `docs/` (`docs/README.md`, `docs/systems/`, `docs/decisions.md`, `docs/findings/`) holds reusable system knowledge, decisions in one place and findings, updated in the same job when a system changes. `.work/` holds the live plan (checked once more before building and archived in `.work/archive/` when done) and daily session logs (written every session, last one read at session start). New `init --docs=local|git` stores `policies.docs` (`local` excludes `/docs/` only when nothing under `docs/` is tracked); new `init --no-work` stores `policies.work: "none"` (no `.work/` created, backups go to `.git/northstar-backup/` or `~/.northstar/backup/<project>/`, and `verify` skips `.work/` checks). A tracked `.gitignore` is never written; missing ignore lines go to `.git/info/exclude` only when `git check-ignore --no-index` says they are not already ignored.
- **First-party skills moved to standalone repositories.** `northstar-design` (replaces `design-foundations` and `signature-ui`), `northstar-orchestrator` (replaces `orchestrator`) and `northstar-appshot` (replaces `appshot`) live at `https://github.com/ugurshelby/<name>` and install with `npx skills add ugurshelby/<name> --skill <name> -g -a <agent>`. `agent-browser` is Vercel's tool and no longer ours. The outside table in `rules/skills.md` is now a catalogue of skills, repositories and tools with licences, adds `CLI-Anything` and `Obscura` (not installed automatically), and is shown only as a list at install.
- **Delegation and quality updates.** Every model that hands out work, with or without an orchestrator skill, puts the worker's `models/<model>/rules.md` lines into the brief, names the goal, data source and measurable limit, and lets the worker choose the method. Lessons are added to a skill only after the owner's yes. `rules/quality.md` adds single-query coalescing for expiring hot cache entries and a short project `verify` skill for non-obvious run or test paths.
- The README is half as long, starts with an example of one agent picking up from another, and links to the website.
- **Fixed: some installed files kept unfilled template marks** such as `<stack>` and `<project>`. They now point to `AGENTS.md`, which the agent completes during the install.
- The website shows the same example, runs two thermostats made by different models, gives the Claude Code plugin command, and draws its sky on the graphics card.
- Projects: set `policies.docs` (`git` or `local`) and `policies.work` (`local` or `none`) in `state.json` and run `repair`; ask the owner before moving `.work/DECISIONS.md` into `docs/decisions.md` (keep any existing `docs/` layout); update `AGENTS.md` session start and end for `docs/` and the last log; and offer to replace old skill copies (`design-foundations`, `signature-ui`, `orchestrator`, `appshot`) with `northstar-design`, `northstar-orchestrator` and `northstar-appshot`, removing old copies only after the owner's yes.

## 6.0.1 - 2026-12-28

- **Fixed: `untrack` reported success when git refused.** It now checks what is still in git, names it and fails. Names with accents or other special letters are found too.
- **Fixed: a project's choice to hide `.env.example` was overruled.** An example file that the project ignores stays ignored. Copies from before this version may already carry the added line `!.env.example` in `.gitignore`.
- **Fixed: human co-authors were removed from commit messages.** Only lines that name an AI tool go, and the word check skips the names of people.
- **Fixed: the commit check missed secrets in paths with accents or other special letters,** such as `ödeme/.env`. Run `repair` or accept this version to refresh the hook.
- **Fixed: teams can work with rule files they share in git.** A `.gitignore` or `AGENTS.md` that is in git before the install stays there and can be committed (`policies.gitignore`, `policies.agents_md`). Existing installs keep their setting.
- Projects: a team that shares `AGENTS.md` in git sets `policies.agents_md` to `tracked` in `state.json` and runs `repair` once. Delete `!.env.example` from `.gitignore` if that file should stay out of git.

## 6.0.0 - 2026-12-28

Version 6: much smaller, and nothing installs itself any more.

- **Updates always ask.** `sync` only says that a release exists. `sync --accept=<version>` installs it after the owner's yes. `policies.updates` is now `ask` or `off`; `auto` and `notify` become `ask`.
- **Six rule pages** in `rules/` replace 15 references, 3 workflows, the security documents, the stack notes and the skill catalog: about 4,250 words instead of about 26,500. Gone are ranks by model name, step-by-step help for weaker models, repeated rules and contradictions.
- **New skill `design-foundations`** replaces the design library of 23 documents. Measurable checks name their standard; matters of taste are offered as choices.
- **Our skills are no longer copied into every project.** `design-foundations`, `signature-ui` and `appshot` are installed once per machine or through the plugin.
- **The list of outside skills** went from about 90 to 12 entries: tools, official product knowledge and one audit.
- **Models:** the routing table is short, its evidence moved to `models/EVIDENCE.md`. Updated from the research reports of 14 to 28 December: Claude Sonnet 5.6 at high for everyday work, Opus 5.6 for hard work, Gemini 4 Neon for repository questions, Opus 5.6 as the fallback for new UI, `max` only after `xhigh` failed. New precautions against silent changes, self-made rules and unchecked measurements. New profiles for GPT-6.2 Sol and Claude Fable 5.2. Questions about a repository no longer fall back to GPT-6.2 Sol, which measured low there, but to Claude Fable 5.2 and Claude Opus 5.5.
- **Fixed: updates could delete or overwrite project files.** A file added inside the Northstar copy was removed by the second update, a file with the same name as a new one was overwritten without a backup, and a second backup replaced the first. An interrupted update now runs again, and links to other places are left alone.
- **Fixed: git hooks and identity are left alone.** A hook the project already had was replaced, and the git name and address were rewritten on every update. Now both stay, and Northstar says so.
- **Fixed:** an update refuses to write through a link, installs exactly the version the owner agreed to (`--accept=<version>`), and keeps files found in a copy without `state.json`.
- **Fixed:** a broken `state.json` is reported instead of passing silently.
- **Fixed:** `repair` recognises its own stale skill links when the project is reached through another spelling of the same path.
- Projects: replace paths to `references/`, `workflows/`, `security/`, `catalog/`, `design/` and `stacks/` in `AGENTS.md`, `CLAUDE.md`, `.claude/agents/` and the project design skill with the matching page in `rules/`.
- Projects: make `AGENTS.md` lighter as described in `rules/setup.md`, "Making a project lighter". Every project rule and decision stays; show the owner what is removed.
- Projects: remove the subagents `scout`, `architect` and `pm` from `.claude/agents/` when they are unchanged and nobody uses them. `critic` stays.

## 5.1.0 - 2026-12-27

- New first-party `signature-ui` skill in `skills/`: seven interface patterns with dependency-free CSS and JavaScript, adapted to each project's own design language. Tactile press, column chart, panel with sliding toggles and ranked list, flowing strip, image archive, lit background and progressive blur, plus a demo page in three themes. The design guide and the design reference point to it.

## 5.0.1 - 2026-12-25

- A public repository that others clone can keep `.gitignore` in git: set `policies.gitignore` to `tracked` in `state.json`. `init`, `repair`, `untrack`, `verify` and the pre-commit hook respect it. The default stays `local`. Projects: run `repair` once after setting it, so the hook is refreshed.

## 5.0.0 - 2026-12-24

- **Projects update themselves.** `sync` runs at session start, checks for a release at most about once a day and installs patch and minor versions. A major version is offered to the owner first. `policies.updates` switches between `auto`, `notify` and `off`. The CLI now goes online for this one purpose, and only to the Northstar repository.
- **One command for every state of a project.** `init` installs, and also upgrades any older copy, including `project-os`. Files edited inside the copy are kept aside.
- **Lessons travel back.** `propose` sends a generic lesson from a project to a local inbox after checking it for names, paths, addresses and secrets. Rules, systems, skills and model advice need the owner's yes.
- **Critical decisions are asked,** even where an agent has write access.
- **`models/ROUTING.md`:** one dated table from job to model, for projects and for skills that hand out work. New profiles for Gemini Helium, GPT-6.3 Astra, Claude Opus 5.5 and Claude 5.6. Gemini 4 Argon is retired. The table was reviewed by three models from different vendors working separately, and every claim that moved a row was opened at its source.
- **Which model really answered:** new rule for tools that continue on an older model after a safety flag.
- **Honest reports.** New verification rules: checked means looked at, fix the cause, missing data stays missing, blocked means report, look tools up, act on the right target.
- Repository: `modules/` and the project map are gone; the showcase lives in `showcase/`.
- Projects: put `node .agents/skills/northstar/scripts/cli.mjs sync --quiet` first in the session-start line of `AGENTS.md`.
- Projects: add to the Owner section of `AGENTS.md` that critical decisions are asked first and that useful findings are offered to Northstar (`references/10-self-update.md` §5).

## 4.4.0 - 2026-12-24

- New idea notebook rule (`references/15-ideas.md`): ideas the owner likes are kept in a local notebook, mentioned when the work fits them, and brought back when an open one has not come up for 14 days. The owner decides which ideas are accepted and which may be applied without asking. Projects: on update, add the idea notebook to the session-start line in `AGENTS.md` as a targeted edit.

## 4.3.1 - 2026-12-18

- New top-level rule: no agent is ever a contributor. No AI author, co-author or credit line in any commit, PR, tag or release, as absolute as never committing `.env`. The project rule template carries it, and the git reference asks to turn tool attribution off at the source.

## 4.3.0 - 2026-12-18

- New first-party `appshot` skill in `skills/`: captures a web app at phone, tablet or desktop size and composes App Store, Google Play, README, social and ad images from a JSON spec at exact platform sizes, with localized and dark variants and a file check. The plugin manifest now lists the root skill explicitly so it keeps loading next to `skills/`.
- Catalog: `logo-design` (brand and identity), `unslop` as a light alternative to `humanizer`, and `pixelfx` with a new browser or 2D game bundle. Writing-voice rules gain a few patterns from `unslop`.
- Added a project map, benchmark showcase and a maintenance design for Grok Bot reports and checked pull requests.
- Added evidence profiles and session rules, starting with Gemini 4 Neon. Installs and updates carry the model index and catalog. On update, add the new model and log directions to the project's existing session-start rules as a targeted edit.
- Clarified automatic project logs, task-level documentation checks and the project owner's design and autonomy choices during setup.

## 4.2.0 - 2026-12-04

- Model routing guide with blind v1 results for UI, writing and backend work, plus a reusable evaluation process. The operate workflow points to it for model selection, task cards and independent review.
- Role assignments can name any supported model and tool for a defined scope. The default role table remains the fallback. Projects: use the Roles section in the new AGENTS template, remove conflicting fixed levels from tool-specific pointers, and add the handoff fields to the task template as a targeted edit.
- Quality and design guidance covers upstream data failures, separate HTTP and core evidence, and separate acceptance checks for reference fidelity and interaction. Writing guidance adds language-specific sample checks for long-form copy.
- Master verification checks the shipped Northstar files and repository documentation. Local folders alongside the skill are outside this check.

## 4.1.0 - 2026-11-19

- Claude Code plugin. The repository is also a plugin marketplace: `/plugin install northstar --marketplace ugurshelby/northstar`. The plugin loads Northstar as a skill and adds owner commands (`/northstar:install`, `status`, `add`, `ship`, `autonomy`, `skills`, `checkup`, `update`) and a session-start hook.
- New `session-check` CLI command, run by the plugin hook: it notes, silently otherwise, when a clone lacks the local hooks or ignore rules, when a newer Northstar is available, or when the project still uses the old project-os install.
- `SKILL.md` gains a mode row for being loaded from the plugin: it works through the project's copy and never installs unprompted.
- Verify checks the plugin manifest, the marketplace entry and the command descriptions, and that `plugin.json` carries the same version as `VERSION`.

## 4.0.0 - 2026-11-19

First public release as Northstar.

- Public repository files: a README for owners, `CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue forms (bug, skill suggestion), a pull request template, and a CI workflow that checks the skill and runs an install smoke test (hooks included) on Linux, macOS and Windows with Node 18 and 22.

- Renamed to **Northstar**. The project copy lives in `.agents/skills/northstar/`, the Antigravity pointer is `.agents/rules/00-northstar.md`, and the hook and exclude markers say `northstar`. Projects: `workflows/update.md` step 1a moves an existing `project-os` install.
- The PowerShell scripts are replaced by one dependency-free Node script, `scripts/cli.mjs` (Node 18+, Windows, macOS, Linux): `init`, `repair`, `link-skills`, `untrack`, `verify` (`--skill` for the master). `npx --yes --package github:ugurshelby/northstar northstar init` installs without a local copy. `repair` migrates old installs; `verify` flags leftovers of the old name. `package.json` carries the same version as `VERSION` (verify checks it). The install no longer copies the master's local kitchen folder or vendored design skills.

- Owner layer (`references/12-owner-layer.md`):
  - `.work/BRIEF.md` (template added) is the yardstick for every plan and "done", written at install from what exists plus at most six questions.
  - Three autonomy levels (`guided`, `balanced`, `autonomous`) chosen by the owner and changeable in plain words, with hard limits that hold at every level.
  - Plain-voice rules with a `tech_level` setting.
  - Owner intents recognized in any language.
  - Proof of done.
  - A report order of result, proof, needs you, next.
- New `pm` subagent: turns owner requests into brief entries and checks finished work against the brief.
- `references/01-operating-model.md` §4 and §7 now defer to the owner layer; session start reads the brief and the owner settings.
- Install gains an owner intake step (2a). The install report and the operate end-of-task step follow the owner layer.
- Turkish words left the shipped commit-message ban list and `.gitignore` template; words in the owner's own language go to `owner.local.json` → `banned_terms`.
- Rule files no longer contain Turkish trigger phrases; owner intents are recognized in any language. `state.json` defaults no longer assume a language.

- Skill system (`references/11-skills.md`): external skills are proposed to the owner in plain language (jobs, how the skills work together, what the owner gains, how work changes), installed only after approval and pinned to a checked commit, then wired into the project's `AGENTS.md` ("Skills" table, flows, overrides), the rules each skill affects, `state.json` and `.work/DECISIONS.md`. Includes the review procedure, updates and removal.
- New `catalog/`: vetted external skills with source, license, commit, status (`listed`, `scanned`, `reviewed`, `avoid`) and fit notes, plus `catalog/bundles.md` with skill sets per project type and phase. No third-party skill is shipped.
- Design step installs design and motion skills from the catalog instead of copying vendored skills; `design/GUIDE.md` points to the catalog.
- `state.json` gains `project.phase`, `agents`, `policies.autonomy`, `skills`; `design.kept_skills` becomes `design.skills`. Projects: rename the field on update.
- Install workflow gains a skills step (4a); housekeeping runs `npx skills check`.
- `skills-lock.json` is a kitchen file: added to the exclude block and the pre-commit hook.
- The verify script checks `catalog/` paths and skips `.work/`, `.git/` and `node_modules/`.

- Phase model (`references/13-phases.md`): idea, prototype, MVP, launch, maintain, each with an exit line and its own required gates (security, tests, tooling, performance, accessibility, monitoring, backups, legal, docs). The agent proposes phase moves and lists the catch-up work; the first public launch is a hard limit at every autonomy level. Includes prototype rules, a 12-point launch go/no-go checklist and phase inference for existing projects.
- Phase wired into install intake, the end-of-task step, the "put it live" and new "phase" owner intents, `templates/AGENTS.md` (Phase line) and `templates/work/QUALITY.md` (`not needed yet`). Projects: on update, infer the phase (§6 there), add the Phase line to `AGENTS.md` and the new rows to `.work/QUALITY.md`.
- Phase qualifiers in the older rules: foundations (`SKILL.md` rule 3, `02`), the security tier (`03` §4) and tests before fixes (`07` §1.7, the `AGENTS.md` worker line) apply from the MVP phase on. The session-start quality reminder skips `not needed yet` and `n/a` rows.
- The whole skill is in English: the design library (14 docs), the security owner prompts and reminder line, the critic subagent prompt, the writing-voice examples and the `SKILL.md` triggers. Design docs no longer name private projects or real brands as examples; `colours/60-30-10-renk-kurali.md` is now `colours/60-30-10-colour-rule.md` and `trends/2026-design-trends-ui-uyarlama.md` is now `trends/2026-design-trends.md`. Projects: update links to the renamed docs.
- Design library fixes: WCAG 2.2 AA throughout, Tailwind v3 and v4 colour token storage, safe areas through `env(safe-area-inset-*)`, contrast notes on the colour pairs, duplicate trios removed.
- The nine design style docs (`design/library/design-styles/`) are rewritten as clean, consistent references: export artifacts, persona voice and unverifiable statistics removed, brand examples replaced by patterns, code samples fixed (fallbacks, reduced motion and reduced transparency, focus rings).

## 3.1.0 - 2026-11-17

- Frontend rules: platform first (native HTML and CSS before JS libraries) and Baseline status deciding whether a feature is used freely or as progressive enhancement (`references/02-architecture-performance.md` §4).
- New `references/02-architecture-performance.md` §6, LLM features designed for cost: deterministic first, smallest model that passes an eval, label-only output for fixed-choice tasks, prompt caching, batch work, per-call logging.
- New Layer 1 rule, tests before fixes (`references/07-quality-gates.md` §1.7); worker rule added to `templates/AGENTS.md`. Projects: add the worker line to their `AGENTS.md` on update.
- New design library doc `design/library/design-techniques/scroll-motion-stack.md`: Lenis with ScrollTrigger, `useGSAP` in React, adopting ready-made effect components, and where not to use any of it.

## 3.0.0 - 2026-11-05

First release as a standalone skill. Replaces the earlier setup wizard (v2) and the per-project quality-gate runbooks.

- Install, operate and update modes; the project copy specializes itself and records its state in `state.json`.
- Kitchen files moved to a local `.work/` folder; `.gitignore` lists itself and tooling patterns live in `.git/info/exclude`.
- Local `commit-msg` and `pre-commit` hooks replace committed hook managers.
- Commit message, branch and identity rules for a clean public history.
- Security tiers T0-T3 on top of the rule reference; security reference v2 with the new paths.
- Quality gates (rules, tooling, adversarial review) folded into `references/07-quality-gates.md`.
- Design step that writes a project design skill and prunes unused design material.
- Stack profiles for Next.js + Supabase + Vercel, Vite SPA, Electron and Python.
