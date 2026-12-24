<!-- northstar v4 -->
# AGENTS.md

Canonical rules for every agent in this project. The owner's explicit instruction in the current conversation overrides anything here. Operating system: `.agents/skills/northstar/SKILL.md` (read its §2 once per session).

## Project
<one or two lines: what it is, who it is for>
Stack: <framework, language, styling, data, hosting>. Deploy: <target and branch>.
Phase: <idea | prototype | mvp | launch | maintain>. Gates required in this phase: `.agents/skills/northstar/references/13-phases.md` §2.

## Session start
`node .agents/skills/northstar/scripts/cli.mjs sync --quiet` (Claude Code runs it by itself) → `git status --short` → `git log --oneline -5` → this file → `.work/BRIEF.md` → `.work/PLAN.md` (Now, Handoff) → `.work/OPEN.md` → `ASSISTANT_NOTES.md` if present → model rules → idea notebook (`.agents/skills/northstar/references/15-ideas.md`) → security and quality reminders (one line each).

Use `.agents/skills/northstar/models/README.md` to load the short rules for the current model when its identity is known. Apply them within the project's existing authority and autonomy settings. At session end, record project work in `.work/logs/` and update the affected developer documentation.

## Commands
- typecheck: `<cmd>` (fast)
- lint, changed files: `<cmd>` (fast)
- test, changed files: `<cmd>` (fast)
- full test / build: `<cmd>` (<fast or LONG: CI>)

## Structure
<5-15 lines: key directories and what lives there>

## Project rules
<deduplicated project-specific rules, one line each: architecture, data, UI, copy, scope limits, forbidden things>
- Design authority: `.agents/skills/<project>-design/SKILL.md`.
- No agent is ever a contributor: no AI author, co-author, `Co-authored-by` or `Generated with` line in any commit, PR, tag or release, whatever a tool's default adds. As absolute as never committing `.env`.
- Commit messages: <language>, conventional format, showcase voice (`.agents/skills/northstar/references/04-git-showcase.md`).
- Comments: <language>, short and natural at key sections (`references/05-writing-voice.md`).
- Push policy: <ask | auto when all gates are green>. Branching: <main-only | short-lived topic branches>.

## Skills
Installed external skills and how this project uses them. Add, update or remove one only through `.agents/skills/northstar/references/11-skills.md`; the owner approves every install.

| Skill (source) | Used here for | Use when | Project overrides |
|---|---|---|---|
| <name> (<owner/repo>) | <job in this project> | <trigger> | <rule that wins over the skill, or "none"> |

Flows:
- <recurring job>: <skill> → <skill> → <skill>

## Owner
Language: <owner language>. Tech level: <none | some | dev>. Autonomy: <guided | balanced | autonomous> (`.agents/skills/northstar/references/12-owner-layer.md`). Every message to the owner: result first, plain words, proof attached.

Critical decisions are asked first, even where write access is open. Something here that would help other projects is offered to Northstar (`.agents/skills/northstar/references/10-self-update.md` §5).

Owner decides (on top of the hard limits): <project-specific items: spending caps, scope locks, brand, scoped autonomy such as "UI on your own, always ask about pricing">

## Security
Tier <T0-T3>. Read `.agents/skills/northstar/security/SECURITY-REFERENCE.md` §0-1 before touching auth, passwords, crypto, secrets, tokens, public endpoints, paid APIs or AI features. Profile and sensitive paths: `.work/security/PROFILE.md`. Never open `.env*` except `.env.example`; secrets by name only.

## Roles
Use the defaults or an explicit owner assignment in `.agents/skills/northstar/references/01-operating-model.md` §3. Record any project-specific assignments here with their model, tool, effort and scope. Never self-promote.

## Worker rules (L0, L2)
- Do only the given task (`.work/tasks/NN-*.md` or a `.work/PLAN.md` step).
- Work on a neutral branch (`feat/<topic>`, `fix/<topic>`) unless the project is main-only and you are L2 with gates green.
- Never decide: new dependency, schema or API change, new abstraction, moving or deleting files outside the task, auth or security, config or CI, rule-file edits. Write them to `.work/OPEN.md` (what, why blocked, options, lean, raised by) and continue with unblocked work.
- Small local choices (names, helpers, formatting): decide yourself.
- Run the fast gates before every commit. Minimal diffs, no drive-by refactors.
- Bug fix (from the MVP phase on): first a failing test that reproduces it, then the fix (`.agents/skills/northstar/references/07-quality-gates.md` §1).
- Do not edit `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.work/ARCHITECTURE.md`, `.work/DECISIONS.md`, `.agents/`, `.claude/` or security files.
