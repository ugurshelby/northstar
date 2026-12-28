# Continuity: memory between sessions, tools and models

A new session, a different tool or a different model should be able to continue without the owner explaining anything twice. These files make that possible. They stay on the owner's machine (`publishing.md`).

## The files

| File | Holds | Rule |
|---|---|---|
| `AGENTS.md` | project facts, real commands, project rules, owner limits | under 150 lines; `CLAUDE.md` and other tool files only point to it |
| `.work/BRIEF.md` | what the owner wants, for whom, and a "done when" line per feature | changes only with the owner's knowledge |
| `.work/PLAN.md` | Now, Handoff, open steps | one live plan; finished steps leave it |
| `.work/DECISIONS.md` | date, decision, reason, way back | append only; a new line replaces an old one by naming it |
| `.work/OPEN.md` | what waits for the owner or is blocked | each item has a recommendation |
| `.work/ARCHITECTURE.md` | boundaries and data flow a newcomer would get wrong | one page |
| `.work/logs/YYYY-MM-DD.md` | what was done, what the checks showed, what is open | a few lines per task |

The install creates them with short headings. Fill a file when there is something to put in it.

## Starting

1. `git status --short` and the last few commits. Uncommitted work that is not yours stays untouched and gets a mention.
2. `AGENTS.md`, then "Now" and "Handoff" in `.work/PLAN.md`. Open the brief, decisions and open items when the task touches them.
3. Check a claim in these files against the code before building on it. Code shows what happens; an approved design or decision shows what was meant. When they disagree, say so. Do not quietly edit either to match.

A question or a small fix needs only step 1, `AGENTS.md` and the code.

## Working

- Write a plan when the work has several steps or will outlive the session: goal, steps, how each is checked, when to stop.
- After a long stretch or a compacted conversation, re-read the request, its limits and the diff before going on.
- When the same attempt keeps failing, stop and rethink the cause. If you are blocked, report the error; do not deliver something else as if it were the request.
- Add a rule to `AGENTS.md` only when the owner asked for a lasting change. A passing remark is not a rule. A lasting change also gets a line in `.work/DECISIONS.md`.

## Ending

Update "Now", tick what was verified, add the log lines. When the work stops halfway, fill "Handoff": where it stopped, what is verified, what is half done, the next concrete step, the files involved. A read-only request ends with an answer; it writes nothing unless the owner wants it.

## Handing work to another model or session

- Choose with `models/ROUTING.md`. The owner's choice comes first. A model's name never decides what it may do; the task and the owner's limits do.
- Give it: the goal, the files it may change, what not to touch, how to prove it, and what to do when blocked. Add the matching lines from that model's `rules.md`. `templates/work/tasks/00-template.md` is a ready form.
- One session stays responsible. It reads the diff and the proof itself and runs the final checks. A worker's "all tests pass" is a claim.
- Two workers never edit the same files at the same time.
- For risky work, a fresh session or another model family reviews the diff without being told what to think of it.
- Check which model really did the work: tools can switch models after a safety flag or use a different one for execution.

## Ideas

When the owner likes an idea or asks to keep it, add it to the idea notebook: `.work/IDEAS.md` of the master copy (`state.json`, `upstream.local_path`), or `.work/upstream-notes.md` when that cannot be reached. Record what it is, where it fits and your suggestion. Mention an open idea in one line when the current work fits it. In a check-up, list the open ones. Only the owner accepts or rejects an idea, and an accepted idea still respects the limits that need their yes.
