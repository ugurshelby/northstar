# Setup: install, update, clean up, share

Each of these starts with the owner's request or yes. A project's own rules, decisions, plans and skills always survive.

## Install

1. **Look first.** `git status --short`; leave uncommitted work alone. Without git, everything except the git steps still works.
2. **Run the script** from the release: `node <northstar folder>/scripts/cli.mjs init <project>`, or `npx --yes --package github:ugurshelby/northstar northstar init <project>`. It copies Northstar, creates missing files from `templates/`, adds ignore rules, hooks and the session-start check, and never overwrites a project file. Read what it reports.
3. **Learn the project.** Stack, commands that really run, deployment, data, existing rule files for any tool, documents, sensitive paths. Check claims against the code.
4. **Ask the owner once,** in plain words: a five-line draft of the brief to correct, how independently to work, the phase you see, how technical to be. "You decide" is an answer; mark your guesses.
   - `guided`: asks before each feature and each design or wording choice.
   - `balanced` (default): asks about product choices the brief leaves open.
   - `autonomous`: asks only what always needs the owner and what lies outside the brief.
5. **Fill the files.** `AGENTS.md` with facts, commands and the rules that are special to this project; `state.json`; the brief, the plan and the decisions still in force; the security profile. Facts a newcomer would get wrong belong here, general advice does not.
6. **One rule system.** Go through older rule files, guides and plans. Move what is true and special to this project, correct what the code disproves, and list the rest. Delete old files only after the owner agreed to the list; anything uncertain stays.
7. **Interface projects:** write the project design skill (`skills.md`), then run `node .agents/skills/northstar/scripts/cli.mjs link-skills`.
8. **Check.** `node .agents/skills/northstar/scripts/cli.mjs verify`, run the named fast commands, read `AGENTS.md` as if you were new.
9. **Report** in a few lines: what is in place, risks found, what was not checked, what waits for them.

A session that only has a copied folder, without a request, does not install.

## Update

At session start `sync --quiet` looks for a release about once a day. It installs nothing: it says that a release exists. `policies.updates` is `ask` or `off`.

When `state.json` has `pending` set, the files are already in place: start at step 3.

1. Read the changelog between the two versions and tell the owner in plain words what changes for this project. Wait for the yes.
2. `node ~/.northstar/master/scripts/cli.mjs sync --accept=<version>` in the project, with the version the owner agreed to. When a newer one came out meanwhile, it stops and you ask again. Files edited inside the copy are kept in `.work/northstar-backup/<old version>/`; files the project added stay.
3. Apply the changelog's "Projects:" items to the project's own files as small edits. Keep every project rule and decision. Leave out an item that does not fit and say why.
4. Go through the backup. Move what matters into the project's own files. When nothing in it is unique, tell the owner it can go.
5. After steps 3 and 4 are finished: `update-done`, then `verify`. Report in two lines.

**Making a project lighter** after a large release: remove from `AGENTS.md` whatever only repeats Northstar, old role ranks, checklists nobody uses and pointers to deleted pages. Before removing a line ask whether a new session would now make a mistake. If yes, it stays. Show the owner the before and after size and the removed rules.

## Check-up

When the owner asks: run `verify`; compare README, `AGENTS.md` and the plan with the code; list unused files, dependencies, merged branches and unused skills; delete after the owner agreed to the list. Logs older than a month belong on it once their decisions are recorded.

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
