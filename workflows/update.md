# Workflow: UPDATE

Brings a project to the latest Northstar release. The script does the copying; an agent does the part that needs judgment. Rules: `references/10-self-update.md` §4.

## 1. The script's part

`node .agents/skills/northstar/scripts/cli.mjs sync` runs at session start and checks for a release at most once a day. Within the same major version it updates the project copy by itself. A new major version waits for the owner:

```
node .agents/skills/northstar/scripts/cli.mjs sync --major
```

Copies older than 5.0.0 have no `sync`. Run the new release from anywhere, for example a clone or the shared copy in `~/.northstar/master`:

```
node <release>/scripts/cli.mjs init <project root>
```

It also moves installs that still live in `.agents/skills/project-os/`. `state.json`, `AGENTS.md`, `.work/` and the project design skill are never overwritten. Files that had been edited inside the copy are kept in `.work/northstar-backup/<old version>/`.

## 2. The agent's part (L3)

Needed when `state.json` → `pending` is set.

1. Read `.agents/skills/northstar/CHANGELOG.md` from `pending.from` to `pending.to` and collect the "Projects:" items.
2. Apply each one to the project's own files as a targeted edit. Keep project rules, and leave out an item that does not fit, with the reason in the log.
3. Replace remaining `project-os` paths in `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, pointer files, `.claude/agents/` and the project design skill. Old logs and decisions stay as they are.
4. Look through `.work/northstar-backup/`. A lesson worth keeping goes to the project's own files, or to the master (`references/10-self-update.md` §5). Then delete the backup.
5. `project.phase` empty: infer it (`references/13-phases.md` §6) and confirm it in the report. No `.work/BRIEF.md` content: draft it from the project's documents and confirm it the same way.
6. Run `node .agents/skills/northstar/scripts/cli.mjs update-done`, then `verify`.
7. Log what changed and tell the owner in two lines.
