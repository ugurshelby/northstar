# Workflow: UPDATE

Brings an installed project copy to a newer master version. L3 only. Full rules in `references/10-self-update.md` §4.

1. Locate the master: `state.json` → `upstream.local_path`, else `upstream.repo` (clone to `.work/scratch/northstar-master/`, delete afterwards). Neither available: tell the owner and stop.
1a. The copy still lives in `.agents/skills/project-os/` (versions before 4.0.0): run the master's `node <master>/scripts/cli.mjs repair <project root>` first. It moves the folder to `.agents/skills/northstar/`, renames `.agents/rules/00-project-os.md`, replaces the hooks and the exclude block and relinks `.claude/skills/`. Then replace every `project-os` path in `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, the pointer files and the project design skill with `northstar`, and delete the old PowerShell scripts if any remain.
2. Read the master `CHANGELOG.md` from the project's `state.json` → `version` up to the master `VERSION`.
3. Replace the generic files in `.agents/skills/northstar/` with the master's: `SKILL.md`, `VERSION`, `references/`, `security/`, `templates/`, `workflows/`, `scripts/`, `CHANGELOG.md`, `package.json`. The catalog stays in the master (`references/10-self-update.md` §2), and so do the plugin folders (`.claude-plugin/`, `commands/`, `hooks/`). Keep `state.json`. Bring back only the stack profiles and design files this project uses (see `state.json`).
4. Apply each changelog item to the project's own files as a targeted edit: `AGENTS.md`, `CLAUDE.md`, pointer files, `.work/` templates, the project design skill. Never overwrite project-specific content.
4a. `project.phase` empty (versions before 4.0.0): infer it (`references/13-phases.md` §6), add the Phase line to `AGENTS.md` and the phase rows to `.work/QUALITY.md`, and confirm the phase in the report.
5. `node .agents/skills/northstar/scripts/cli.mjs repair`, then `node .agents/skills/northstar/scripts/cli.mjs verify`.
6. Bump `state.json` → `version` and `updated`; log what changed; tell the owner in two lines.
