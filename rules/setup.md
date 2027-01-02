# Setup: install, update, clean up, share

Each of these starts with the owner's request or yes. Rule, settings, memory and hook files never change unasked, on install or update. A project's own rules, decisions, plans and skills always survive.

## Install

1. **Read first, write nothing.** Read Northstar and inspect the existing setup (`git status --short`; leave uncommitted work alone; without git, everything except git steps still works). Ask one first question: **only this project, or the whole machine?**
2. **Whole machine (`global`).** Run `node <northstar folder>/scripts/cli.mjs global` (or `npx --yes --package github:ugurshelby/northstar northstar global`). It surveys Claude Code (`~/.claude/CLAUDE.md`, `settings.json`, skills), Codex (`~/.codex/AGENTS.md`, `config.toml`, `~/.agents/skills`), Gemini/Antigravity (`~/.gemini/GEMINI.md`, `settings.json`, skills) and the presence of Cursor, Windsurf, Copilot and OpenCode, without printing settings contents. Read the existing rule files and the skill and settings locations of every tool found (never open secrets). Show contradictions, scope and proposals. Flag any missing rule file the command would create in an existing tool folder before asking what to apply. Apply only what was accepted: `global --yes --tools=...` writes only the `<!-- >>> northstar -->` / `<!-- <<< northstar -->` section from `templates/global.md` into the rule files of selected tools, backing up existing files to `~/.northstar/backup/<timestamp>/`. Symlinks are never written through; say so. Explain undo: `global --undo` previews and `global --undo --yes` removes or restores only the marked section, never the person's other lines.
3. **Project: inspect and plan first.** Learn the project: stack, commands that really run, deployment, data, existing rule files for any tool, existing `docs/`, sensitive paths; check claims against the code. Run `init <project> --plan`. It prints the exact plan (files to create, existing files to change and how, hooks, ignore rules) and writes nothing.
4. **Ask the owner once,** in plain words:
   - approval of the `init` plan, explaining backup and undo (`undo <project>` shows the plan; `undo <project> --yes` reverts the last first-time install, restores changed existing files, removes unchanged created files, and keeps and names any edited ones);
   - whether `docs/` goes into git (`--docs=git`) or stays local (`--docs=local`), and whether this project uses `.work/` (omit it with `--no-work`, which sets `policies.work` to `none` and puts backups in `.git/northstar-backup/` or, without git, `~/.northstar/backup/<project>/`);
   - a five-line draft of the brief to correct, the phase you see, how technical to be, and how independently to work ("You decide" is an answer; mark guesses):
     - `guided`: asks before each feature and each design or wording choice.
     - `balanced` (default): asks about product choices the brief leaves open.
     - `autonomous`: asks only what always needs the owner and what lies outside the brief.
   - each Northstar skill one by one (`northstar-design`, `northstar-orchestrator`, `northstar-appshot`), and whether to install it for this project or the whole machine (`skills.md`). Show only the outside catalogue list; install nothing from it unasked.
5. **Apply only what was accepted.** Run `init <project> --yes` with the accepted `--docs=local|git` and `--no-work` flags. Fill `AGENTS.md` with facts, commands and project-specific rules; `state.json`; and the brief, plan, `docs/` index or decisions, and security profile (skipping `.work/` when `policies.work` is `none`). Only facts a newcomer would get wrong belong here.
6. **One rule system.** Go through older rule files, guides and plans. Move what is true and special to this project, correct what the code disproves, and list the rest. Delete old files only after the owner agreed to the list; anything uncertain stays.
7. **Interface projects:** write the project design skill (`skills.md`), then run `node .agents/skills/northstar/scripts/cli.mjs link-skills`.
8. **Check and report.** Run `node .agents/skills/northstar/scripts/cli.mjs verify`, run the named fast commands, read `AGENTS.md` as if new, and report in a few lines: what is in place, risks found, what was not checked, what waits for them.

A session that only has a copied folder, without a request, does not install.

## Update

At session start `sync --quiet` looks for a release about once a day. It installs nothing: it says that a release exists. `policies.updates` is `ask` or `off`. The same consent rule holds: rule, settings, memory and hook files never change unasked.

When `state.json` has `pending` set, the files are already in place: start at step 3.

1. Read the changelog between the two versions and tell the owner in plain words what changes for this project. Wait for the yes. (`init <project> --plan` previews without writing; on an already installed project, `init <project>` updates once accepted.)
2. `node ~/.northstar/master/scripts/cli.mjs sync --accept=<version>` in the project, with the version the owner agreed to. Only the approved version can be installed. If the command reports a mismatch, ask again. Files edited inside the copy are kept in `.work/northstar-backup/<old version>/` (or `.git/northstar-backup/` / `~/.northstar/backup/<project>/` when `policies.work` is `none`); files the project added stay.
3. Propose each changelog "Projects:" item before editing the project's own files, and apply only what was accepted. Keep every project rule and decision. Leave out an item that does not fit and say why.
   - Offer to replace old Northstar skill copies (`appshot`, `design-foundations`, `signature-ui`, `orchestrator`) with the new standalone skills (`northstar-appshot`, `northstar-design`, `northstar-orchestrator`); remove old copies only after the owner's yes.
   - If the project uses `.work/`, ask before moving `.work/DECISIONS.md` into `docs/decisions.md`; keep any existing `docs/` layout.
4. Go through the backup. Move what matters into the project's own files. When nothing in it is unique, tell the owner it can go.
5. After steps 3 and 4 are finished: `update-done`, then `verify`. Report in two lines.

**Making a project lighter** after a large release: remove from `AGENTS.md` whatever only repeats Northstar, old role ranks, checklists nobody uses and pointers to deleted pages. Before removing a line ask whether a new session would now make a mistake. If yes, it stays. Show the owner the before and after size and the removed rules.

## Check-up

When the owner asks: run `verify`; compare README, `AGENTS.md`, `docs/` and the plan with the code; list unused files, dependencies, merged branches and unused skills; delete after the owner agreed to the list. Logs older than a month belong on it once their decisions are recorded.

## Share a lesson

When something would help other projects, offer it in one line. After the yes, write it without names, paths, data or secrets:

```
# <short title>
Kind: lesson | rule | system | skill | model
Why: <the problem it prevents>
Change: <what Northstar should say or do, and where>
Evidence: <what was seen or measured, with the date>
Owner approved: <YYYY-MM-DD>
```

`node .agents/skills/northstar/scripts/cli.mjs propose <file>` checks it and puts it into `~/.northstar/inbox/` for the weekly round. A project session never edits the master's rules.
