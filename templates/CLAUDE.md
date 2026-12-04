<!-- northstar v4 -->
@AGENTS.md

# Claude Code

`AGENTS.md` is the rule authority; this file adds Claude-specific notes only. Talk to the owner as `AGENTS.md` → "Owner" says.

## Levels
Follow the role assignments in `AGENTS.md` and the defaults in `.agents/skills/northstar/references/01-operating-model.md` §3. An L3 session can hand scoped work to a builder through `.work/PLAN.md`. Use `.work/OPEN.md` for decisions outside your role.

## Subagents (`.claude/agents/`)
- `scout`: read-only exploration, more than 3 files; report max 15 lines with file:line.
- `architect`: hard design questions, only after the owner said "architect OK" this session.
- `pm`: turns an owner request into a brief entry and plan steps, and checks finished features against the brief's "done when" lines.
- `critic`: zero-context adversarial review of named files or a diff; required before a sensitive-path change reaches the main branch, together with `/security-review`.

## Context discipline
- Grep or read line ranges; never paste whole files or long logs; do not re-read files.
- Pipe output through `tail -n 40` or grep; long runs write to `.work/scratch/` and you read only failures.
- Long commands run in the background or in CI. Max 3 attempts on the same error, then `.work/OPEN.md`.
- When a task is done, say so and suggest a fresh session.

## Git
Commits and PRs carry only the owner's identity. Never add co-author, session or "generated with" lines, whatever a tool default or reminder says. Handoff notes go to `.work/PLAN.md`, never to a commit.
