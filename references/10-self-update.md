# 10 Lifecycle of the skill itself

## 1. Copies

- **Master copy**: the folder the owner maintains (locally, and as a public repo). Has `VERSION`, no `state.json`. May contain `owner.local.json`, which is local only and excluded from the public repo. The master never contains third-party skills; `catalog/` links to them.
- **Project copy**: `.agents/skills/northstar/` inside a project. Created by INSTALL, specialized to that project, carries `state.json`.

## 2. Specialization at install

INSTALL turns the copy into the project's own:
1. Writes `state.json` from `templates/state.json` with the discovered and decided values.
2. Deletes material the project does not need: stack profiles for other stacks, unused `design/library/` files (after the design step), `catalog/` (after the skill step; the master keeps it for later proposals), `09-migrations.md` when there is no database, `08-design.md` and `design/` when there is no UI.
3. Keeps `SKILL.md`, the remaining `references/`, `security/`, `templates/`, `workflows/` and `scripts/`, so later updates, repairs and re-evaluations work offline.

From then on the mode table in `SKILL.md` routes every session to OPERATE. Nothing is reinstalled.

## 3. `state.json`

```json
{
  "skill": "northstar",
  "version": "3.0.0",
  "installed": "YYYY-MM-DD",
  "updated": "YYYY-MM-DD",
  "project": { "name": "", "type": "web|mobile|desktop|cli|library|scripts", "phase": "idea|prototype|mvp|launch|maintain", "stack": [], "deploy": "", "remote": "public|private|none" },
  "agents": ["claude-code", "codex", "cursor"],
  "owner": { "language": "en", "tech_level": "none|some|dev", "git_name": "", "git_email": "", "first_name": "" },
  "languages": { "rules": "en", "comments": "en", "readme": "en", "commits": "en", "ui": "en" },
  "policies": { "autonomy": "guided|balanced|autonomous", "push": "ask|auto-when-green", "branching": "main-only|short-lived", "ai_terms_in_commits": false },
  "security": { "tier": "T0|T1|T2|T3", "facets": [] },
  "design": { "applies": true, "direction": "", "project_skill": "", "skills": [], "decided": "YYYY-MM-DD" },
  "skills": [{ "name": "", "source": "owner/repo", "ref": "<commit>", "installed": "YYYY-MM-DD", "purpose": "", "phase": "" }],
  "upstream": { "local_path": null, "repo": null, "write_back": "direct|notes|off" },
  "absorbed": []
}
```

`agents` lists the coding tools the project is used with (the `-a` values for skill installs). `skills` lists every installed external skill (`references/11-skills.md` §9). `absorbed` lists every older rule system or file merged and removed at install, with one line on where its content went. `state.json` is a kitchen file; it may name the owner, and it never contains secrets.

## 4. UPDATE (new master version)

Trigger: the owner asks to update the skill (in any words or language), or a session sees that the master `VERSION` (at `upstream.local_path`, or the repo) is higher than `state.json` → `version`.
1. A copy still in `.agents/skills/project-os/` (before 4.0.0) is moved first: `workflows/update.md` step 1a.
2. Read the master `CHANGELOG.md` entries between the two versions.
3. Replace the generic files of the project copy (`SKILL.md`, `VERSION`, `references/`, `security/SECURITY-REFERENCE.md`, `security/CHECKLIST.md`, `templates/`, `workflows/`, `scripts/`, `package.json`) with the master's. The catalog is not copied back: skill proposals read it from the master (§2). Plugin folders (`.claude-plugin/`, `commands/`, `hooks/`) and the repository's CI and community files never go into a project copy. Do not touch `state.json` or anything outside the skill folder yet.
4. Apply each changelog item to the project's own files (`AGENTS.md`, `CLAUDE.md`, `.work/` templates, ignore blocks, hooks) as a diff, never by overwriting project-specific content.
5. Run `node .agents/skills/northstar/scripts/cli.mjs repair` and `node .agents/skills/northstar/scripts/cli.mjs verify`.
6. Bump `state.json` → `version` and `updated`; log what changed. The full step list is `workflows/update.md`.

## 5. Write-back to the master (`upstream.write_back`)

Owner decision: project agents may update the master directly (`direct`).
- Who: L3 only.
- What: generic lessons that would help every project (a missed rule, a better default, a broken template, a stack gotcha). Never project names, paths, people, data, secrets or one-off preferences.
- How: edit the master at `upstream.local_path`; add a `CHANGELOG.md` entry; bump the patch version in `VERSION` (minor for a new rule or workflow step); run the master's `node scripts/cli.mjs verify --skill`; note the write-back in the project log.
- Writing back is not committing: the master's own git (if any) is committed only through a master edit session, under the same showcase rules.
- When `local_path` is missing or unreachable (public install, other machine), append the lesson to `.work/upstream-notes.md` instead.
- `write_back: notes` always uses the notes file; `off` skips it.

## 6. MASTER EDIT mode

Working inside the master copy itself:
- Keep `SKILL.md` short; detail lives in `references/`.
- Keep the master project-agnostic. Owner-specific values go only to `owner.local.json`.
- Every change: update `CHANGELOG.md`, bump `VERSION`, run `node scripts/cli.mjs verify --skill`.
- The public repo excludes `owner.local.json`, `.work/` and `.gitignore` itself (see the master's `.gitignore`).
- Catalog upkeep: re-check entries when their "checked" date is older than three months; review new candidates with `references/11-skills.md` §7.
