# Workflow: OPERATE

Every session in an installed project.

## 1. Start

1. The session-start list in `references/01-operating-model.md` §2.
2. `state.json` → `project.phase` empty: infer it and confirm it in one line (`references/13-phases.md` §6).
3. `node .agents/skills/northstar/scripts/cli.mjs sync --quiet` (Claude Code has already run it). Follow the notes it prints; no output means nothing to do.
4. Fresh clone or missing hooks (`.git/hooks/commit-msg` without the northstar marker, no exclude block): run `node .agents/skills/northstar/scripts/cli.mjs repair` before the first `git add`.
5. Locate the developer documentation relevant to the current task. Check it against the code before relying on it. Record unrelated discrepancies as follow-up work.
6. Open ideas that fit the task: mention them in one line before starting; apply accepted ones as agreed (`references/15-ideas.md` §4-5).

## 2. Work

Follow the rules in `SKILL.md` §2 and the project's `AGENTS.md`. Owner requests are read as intents (`references/12-owner-layer.md` §5); a new feature first goes into the brief, then the plan. Ask the owner only what the autonomy level requires. The loop: plan if multi-step, small coherent commits, fast gates after each step, docs updated in the same change, log measured facts.

When choosing a model, assigning a scoped task, or setting up an independent review, follow `references/14-model-routing.md`. Keep one lead session responsible for acceptance and integration.

## 3. End of a task

- Fast gates green; slow gates queued in CI or noted as not run.
- `.work/PLAN.md` ticked, Now updated; Handoff filled if work stops mid-way.
- Append an entry to the day log (`.work/logs/YYYY-MM-DD.md`) for any project work, including reviewed findings, failed checks or a handoff.
- `.work/scratch/` emptied of this task's leftovers.
- Security reminder R4 if the task added a public endpoint, a paid or AI integration, an auth change or new personal data.
- A phase exit line met (`references/13-phases.md` §1): propose the move (§4 there).
- New need, new service in the stack or a phase change: propose the matching skills (`references/11-skills.md` §2).
- A generic lesson learned: offer it to the master (`references/10-self-update.md` §5).
- The brief: "done when" lines met by this task are checked off in `.work/BRIEF.md`; the `pm` pass confirms it for features (`references/12-owner-layer.md` §8).
- Report to the owner with proof (`references/12-owner-layer.md` §6-7). Close with at most one forgotten open idea (`references/15-ideas.md` §4).

## 4. Housekeeping (owner asks for a check-up or clean-up, or every ~10 sessions on L3's own initiative)

1. `node .agents/skills/northstar/scripts/cli.mjs verify` and fix failures.
2. Docs freshness: README, `docs/`, `.env.example`, `AGENTS.md`, `.work/ARCHITECTURE.md` against the code.
3. Dead code and dependencies (`npx knip` or the stack equivalent; read before deleting).
4. Branches: merged or empty ones deleted locally and on the remote; ones with unique commits reported.
5. Logs older than 15 days and reports older than 30 days deleted after their facts moved to DECISIONS or the plan.
6. Design skill still matches the live tokens and components.
7. Skills: `npx skills check`; updates and removals through `references/11-skills.md` §8; `AGENTS.md` → "Skills" still matches what is installed.
8. Security reminder check and quality status table.
9. Idea notebook: list the open ideas with a suggestion for each (`references/15-ideas.md` §4).
Log what was done.
