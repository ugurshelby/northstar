<!-- northstar v4 -->
@AGENTS.md

# Claude Code

`AGENTS.md` is the rule authority; this file adds Claude-specific notes only. Talk to the owner as `AGENTS.md` → "Owner" says.

## Levels
- L3 DECIDER (Opus-class or higher, effort medium+): decides, plans, migrates, restructures, edits rule files, writes back to the master skill. Hands large mechanical work to an L2 session through `.work/PLAN.md`.
- L2 BUILDER (Sonnet-class, Opus at low effort): implements `.work/PLAN.md` exactly; blockers to `.work/OPEN.md`, then tells the owner in one plain line that some work is waiting for a stronger model.
- L1 SCOUT (Haiku-class): read-only reports.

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
