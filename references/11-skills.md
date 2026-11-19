# 11 Skills: choosing, installing and wiring external skills

Northstar ships no third-party skills. `catalog/` lists vetted ones: what each does, when it helps, how it fits. This file is the procedure an agent follows to turn that catalog into a project's own, small, working skill set, and to write that set into the project's rules so that every agent uses it the same way.

## 1. Principles

1. **The owner approves every install.** A skill adds someone else's instructions to the project. No autonomy level installs one silently.
2. **Checked first.** Propose catalog entries with status `reviewed` or `scanned`. A `listed` entry, or anything outside the catalog, goes through §7 before it is proposed. Never propose an entry marked `avoid`.
3. **Few and sharp.** Every skill costs context and can conflict with another. A typical project runs 4 to 8 skills. Install single skills, not whole collections.
4. **Northstar stays in charge.** Installed skills rank below the owner, the project rules and Northstar in the instruction order (`references/01-operating-model.md` §1). Where a skill disagrees, the project's `AGENTS.md` says which rule wins (§6).
5. **Local, like all tooling.** Skill folders and the installer's lock file stay out of the project's git history.

## 2. When to propose skills

- At the end of INSTALL, after the design step.
- When the project phase changes (`state.json` → `project.phase`: idea, prototype, mvp, launch, maintain; `references/13-phases.md` §4 step 3).
- When a new need appears: a new service in the stack (payments, email), a recurring problem (the same kind of bug twice), a new surface (a landing page next to the app).
- When the owner asks ("which skills would help?").
- During housekeeping: a skill that has not been used for a long time is proposed for removal.

Each time, propose only what changed. Do not repeat a full proposal the owner already answered; `.work/DECISIONS.md` lists past choices and refusals.

## 3. Selecting

Inputs: `state.json` (type, stack, phase, security tier, design direction, agents in use), the brief, the existing code, the connected tools.

1. Start from the matching bundle in `catalog/bundles.md`.
2. Drop entries for tools the project does not use; add the platform skills for the stack it does use (`catalog/platforms.md`).
3. Keep one aesthetic direction at most (`catalog/design.md`).
4. Check overlaps with Northstar and between skills; each entry's "Fit" note says what to skip or override.
5. Read the current `SKILL.md` of every candidate. If it changed since the catalog review, review it again (§7) or leave it out.

## 4. The proposal to the owner

Written in the owner's language and in plain words (no tool or framework names unless the owner uses them). Group the skills by job, not by repository. For each group:

- **Jobs:** what this group does in this project ("checking that each screen really works", "making the landing page convincing").
- **Skills:** which skills, one short line each.
- **How they work together:** one sentence in order ("one finds the cause of a bug, one writes a test that proves it, one checks the fix before I call it done").
- **What you gain:** in outcomes the owner cares about: fewer broken releases, faster pages, proof screenshots, clearer copy.
- **How our work changes:** what the owner will notice, for example "before each fix I'll show you a test that fails, then passes".

Then:
- optional extras, marked as optional;
- anything that needs the owner's account, money or a tool on their machine;
- what was considered and left out, one line each;
- the question: install all, choose some, or none.

Example group, with the owner's language set to English:

> **Catching bugs before you see them** (3 skills)
> One skill traces a bug to its real cause, one makes me prove the bug with a test before fixing it, and one makes me check the result before I tell you it's done.
> You gain: fixes that stay fixed, and "done" that actually means done.
> What changes: in my reports you'll see "test failed before, passes now" next to each fix.

## 5. Installing

Run from the project root, one command per approved skill:

```bash
npx skills add <owner>/<repo>@<commit> --skill <name> -a <agent> [-a <agent>...] -y
```

- `<commit>`: the full SHA of the commit that was checked (the catalog gives the short form). If the skill's folder changed since then, read the diff and apply §7 to the changed parts; then pin to the newer commit. Never install an unpinned skill.
- `<agent>`: every agent the project uses (`state.json` → `agents`, for example `claude-code`, `codex`, `cursor`).
- Project scope only; never `-g` for a project skill.
- The `npx skills` CLI cannot run (it needs a recent Node): copy the skill folder from the pinned commit into `.agents/skills/<name>/`, then `node .agents/skills/northstar/scripts/cli.mjs link-skills`.

After installing:
1. `npx skills list` shows each skill as `tracked`.
2. `git status --short` shows no skill folders and no `skills-lock.json`. If it does, the exclude block is missing: run `node .agents/skills/northstar/scripts/cli.mjs repair`.
3. Each agent in use can see the skill (for Claude Code, `.claude/skills/<name>`).

## 6. Wiring the skills into the project

Installing is half the job. In the same session, update the project's own rules so that every agent, now and later, knows which skill to use, when, and in what order.

1. **`AGENTS.md` → "Skills"** (template in `templates/AGENTS.md`). This is the single map all agents read:
   - a table: skill, what it is used for here, when to use it (the trigger), project overrides;
   - "Flows": the order in which skills run for recurring jobs, for example `Bug fix: systematic-debugging → test-driven-development → verification-before-completion`;
   - overrides live here, not in the skill files, so that skill updates stay clean. Example: "`writing-plans`: not used; plans follow `.work/PLAN.md`".
2. **The rules a skill changes.** Point to the skill wherever the project's rules describe that job:
   - test skill → the worker rules and `.work/QUALITY.md`;
   - browser-testing skill → the "UI change is done when" line;
   - design skills → the project design skill's "Active skills";
   - security audit → `.work/security/PROFILE.md`, saying when it runs;
   - deploy skill → the deploy commands in `AGENTS.md`.
3. **`state.json` → `skills`:** one entry per skill (§9).
4. **`.work/DECISIONS.md`:** one line per approved skill with the reason, and one line per refused skill so it is not proposed again.
5. **Day log:** the commands run and the result of the checks in §5.
6. **Tell the owner** in two or three plain sentences what is now in place and how they will notice it.

## 7. Reviewing a skill

Used by catalog maintainers to mark an entry `reviewed`, and by agents before proposing anything outside the catalog.

1. **Source.** The official publisher, or a maintainer with a public track record. A license that allows use. A commit in the last six months. Not archived.
2. **Read everything.** The `SKILL.md` and every file in its folder. Scripts are read line by line; note what they run and when.
3. **Reject on any of these:**
   - hiding actions from the user, or telling the agent not to mention something;
   - skipping confirmations or permissions;
   - disabling hooks or checks (`--no-verify`, permission bypass flags);
   - reading or sending secrets or env files;
   - fetching and running remote code (`curl … | sh`);
   - installing global packages without saying so;
   - telemetry without opt-in;
   - overriding the user's or the project's instructions.
4. **Note conflicts with Northstar:** a second planning or approval flow, commit trailers or co-author lines, committed agent files, a writing style that breaks the owner voice. Each conflict becomes a "Fit" note and, once installed, an override line in `AGENTS.md`.
5. **Record:** status, date, the reviewed commit, notes. Scripts that run code are named in the notes.

## 8. Updating and removing

- **Housekeeping:** run `npx skills check`. For each update, read the diff and apply §7 to the changed parts.
  - Owner autonomy "guided" or "balanced": ask before updating.
  - Owner autonomy "autonomous": update reviewed skills with a clean diff, then report.
- **Removing:** `npx skills remove <name> -y`. Then delete its rows in `AGENTS.md`, its pointers in other rules and its `state.json` entry, and log the removal.

## 9. `state.json` → `skills`

```json
{
  "name": "test-driven-development",
  "source": "obra/superpowers",
  "ref": "<commit>",
  "installed": "YYYY-MM-DD",
  "purpose": "test-first bug fixes and logic",
  "phase": "mvp"
}
```
