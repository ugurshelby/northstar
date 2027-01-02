# Continuity: memory between sessions, tools and models

A new session, a different tool or a different model should be able to continue without the owner explaining anything twice. These files make that possible.

## The files

| File | Holds | Rule |
|---|---|---|
| `AGENTS.md` | project facts, real commands, project rules, owner limits | under 150 lines; `CLAUDE.md` and other tool files only point to it |
| `docs/README.md`, `docs/systems/`, `docs/decisions.md`, `docs/findings/` | how systems work, dated decisions (reason, way back) and reusable findings, by category | written only when the knowledge will be used again; keep any existing `docs/` layout |
| `.work/BRIEF.md` | what the owner wants, for whom, and a "done when" line per feature | changes only with the owner's knowledge |
| `.work/PLAN.md` | Now, Handoff, open steps | one live plan; finished plans move to `.work/archive/` |
| `.work/OPEN.md` | what waits for the owner or is blocked | each item has a recommendation |
| `.work/logs/YYYY-MM-DD.md` | what was done, what the checks showed, what is open | a log every session; a few lines per task |

Decisions live in one place: `docs/decisions.md` (or `.work/DECISIONS.md` in a project that chose to keep them there), append-only, where a new line replaces an old one by naming it.

**Policies (`state.json`).** `policies.work` is `local` (default) or `none` (`init --no-work`): with `none`, skip all `.work/` reads, writes and archives throughout Northstar. Use the session and project docs for context and give plans, logs, ideas and findings in the reply. Northstar never creates `.work/`, `verify` skips `.work/` checks, and backups go to `.git/northstar-backup/` (or `~/.northstar/backup/<project>/` without git). `policies.docs` is `""` (not asked yet), `git` (no Northstar exclusion for `/docs/`, other ignore rules still apply and nothing is staged) or `local` (adds `/docs/` to `.git/info/exclude` only when nothing under `docs/` is tracked). Edit `state.json` and run `repair` to change either policy.

## Starting

1. `git status --short` and the last few commits. Uncommitted work that is not yours stays untouched and gets a mention.
2. Read `AGENTS.md` and relevant entries in the chosen decisions file before work. Then read "Now" and "Handoff" in `.work/PLAN.md` and the last file in `.work/logs/` (when `.work/` is used). Open the brief, open items and the matching `docs/` page before work that touches a system.
3. Confirm critical points from those pages in the code before building on them. Code shows what happens; an approved design or decision shows what was meant. When they disagree, say so. Do not quietly edit either to match.

A question or a small fix needs only step 1, `AGENTS.md`, relevant decisions, the last log if used and the code.

## Working

- **Plan.** For work with several steps or that will outlive the session, write a plan (goal, steps, how each is checked, when to stop), check it once more and correct gaps before building, and archive it in `.work/archive/` when finished. Skip plans for small jobs.
- **Keep `docs/` current.** When the work changes how a system works, update the matching `docs/` page in the same job, without being asked. Add a new page only when the knowledge will be used again.
- After a long stretch or a compacted conversation, re-read the request, its limits and the diff before going on.
- When the same attempt keeps failing, stop and rethink the cause. If you are blocked, report the error; do not deliver something else as if it were the request.
- Add a rule to `AGENTS.md` only when the owner asked for a lasting change, and record it in the decisions file. A passing remark is not a rule.
- A lesson learned is added to a skill only after the owner's yes.

## Ending

Write a log in `.work/logs/YYYY-MM-DD.md` every session (when `.work/` is used): what was done, what checks showed, what is open. Update "Now", tick what was verified, and archive finished plans in `.work/archive/`. When work stops halfway, fill "Handoff": where it stopped, what is verified, what is half done, the next concrete step and the files involved. A read-only question changes no project files unless the owner wants it.

## Handing work to another model or session

- Choose with `models/ROUTING.md`. The owner's choice comes first. A model's name never decides what it may do; the task and the owner's limits do.
- Every model that hands out work, with or without an orchestrator skill, puts the worker's `models/<model>/rules.md` lines into the brief.
- Name the goal, the data source, the files it may change, what not to touch, what to do when blocked, and a measurable limit (such as "under 500 ms, measure and repeat"). Let the worker choose the method. `templates/work/tasks/00-template.md` is a ready form.
- One session stays responsible. It reads the diff and the proof itself and runs the final checks. A worker's "all tests pass" is a claim.
- Two workers never edit the same files at the same time.
- For risky work, a fresh session or another model family reviews the diff without being told what to think of it.
- Check which model really did the work: tools can switch models after a safety flag or use a different one for execution.

## Ideas

When the owner likes an idea or asks to keep it, add it to the idea notebook: `.work/IDEAS.md` of the master copy (`state.json`, `upstream.local_path`), or `.work/upstream-notes.md` when that cannot be reached. Record what it is, where it fits and your suggestion. Mention an open idea in one line when the current work fits it. In a check-up, list the open ones. Only the owner accepts or rejects an idea, and an accepted idea still respects the limits that need their yes.
