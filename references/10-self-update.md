# 10 Lifecycle of the skill itself

## 1. Copies

- **Master copy**: the repository the owner maintains. Has `VERSION`, no `state.json`. May contain `owner.local.json`, which is excluded from Git. The master never contains third-party skills; `catalog/` links to them.
- **Project copy**: `.agents/skills/northstar/` inside a project. Created by INSTALL, specialized to that project, carries `state.json`.

## 2. Specialization at install

INSTALL turns the copy into the project's own:
1. Writes `state.json` from `templates/state.json` with the discovered and decided values.
2. Deletes material the project does not need: stack profiles for other stacks, unused `design/library/` files (after the design step), `09-migrations.md` when there is no database, `08-design.md` and `design/` when there is no UI.
3. Keeps `SKILL.md`, the remaining `references/`, `catalog/`, `models/`, `security/`, `skills/`, `templates/`, `workflows/` and `scripts/`, so later repairs and re-evaluations work offline. Read the relevant catalog, model or first-party skill entries on demand.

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
  "policies": { "autonomy": "guided|balanced|autonomous", "push": "ask|auto-when-green", "updates": "auto|notify|off", "branching": "main-only|short-lived", "gitignore": "local|tracked", "ai_terms_in_commits": false },
  "security": { "tier": "T0|T1|T2|T3", "facets": [] },
  "design": { "applies": true, "direction": "", "project_skill": "", "skills": [], "decided": "YYYY-MM-DD" },
  "skills": [{ "name": "", "source": "owner/repo", "ref": "<commit>", "installed": "YYYY-MM-DD", "purpose": "", "phase": "" }],
  "upstream": { "local_path": null, "repo": null, "write_back": "direct|ask|notes|off" },
  "pending": null,
  "absorbed": []
}
```

`agents` lists the coding tools the project is used with (the `-a` values for skill installs). `skills` lists every installed external skill (`references/11-skills.md` §9). `absorbed` lists every older rule system or file merged and removed at install, with one line on where its content went. `pending` is set by an update whose changelog asks for changes in the project's own files. `state.json` is a kitchen file; it may name the owner, and it never contains secrets.

## 4. Updates

- **Source.** Releases are version tags in the Northstar repository. Work between two tags never reaches a project.
- **Shared copy.** `~/.northstar/master` holds the latest release for every project and skill on the machine. `cli.mjs fetch` refreshes it and prints its place; a skill that chooses models reads `models/ROUTING.md` there.
- **When.** `cli.mjs sync` runs at session start: Claude Code runs it through `.claude/settings.json`, other tools through the session-start line in `AGENTS.md`. It goes online at most about once a day and stays silent when there is nothing to say. Offline is not an error.
- **What happens** depends on `state.json` → `policies.updates`:
  - `auto` (default): patch and minor releases are installed; a major release is offered to the owner.
  - `notify`: every release is offered.
  - `off`: no checks.
- **What is touched.** Only the generic files inside `.agents/skills/northstar/`, the local git hooks and the ignore block. Project rules, plans and the design skill are the agent's part: [the update workflow](../workflows/update.md) §2.

## 5. From a project to the master

A project often finds something every project could use: a missed rule, a better default, a check that would have caught a bug, a small system, a skill.

1. **Notice.** At the end of a task ask: would this help a different project? One-off preferences and anything tied to this product stay here.
2. **Ask when it matters.** `upstream.write_back` sets the default:
   - `direct`: a small lesson (a fix, a gotcha, a clearer sentence) is sent without asking and mentioned in the report. Anything critical is asked first: a new rule, system, skill or model recommendation, or a changed default.
   - `ask` (default): every lesson is asked first.
   - `notes`: the lesson is only written to `.work/upstream-notes.md`.
   - `off`: nothing is recorded.
   The question is one plain line with the gain: "This check would help your other projects too. Shall I add it to Northstar?" A no is logged in `.work/DECISIONS.md` and not asked again.
3. **Write it for any project.** No project names, people, paths, data or secrets. Use this form in `.work/scratch/`:

   ```
   # <short title>
   Kind: lesson | rule | system | skill | model
   Why: <the problem it prevents, in general terms>
   Change: <what Northstar should say or do, and in which file>
   Evidence: <what was measured or seen, with the date>
   Owner approved: <YYYY-MM-DD, required for every kind except lesson>
   ```

4. **Send it.** `node .agents/skills/northstar/scripts/cli.mjs propose <file>` checks the text and puts it into `~/.northstar/inbox/`. The next weekly release picks it up. An urgent one is released the same day from a master session.

A project session never edits the master's files. Someone who installed Northstar from the public repository can open an issue there with the same text.

## 6. MASTER EDIT mode

Working inside the master copy itself:
- Keep `SKILL.md` short; detail lives in `references/`.
- Keep the master project-agnostic. Owner-specific values go only to `owner.local.json`.
- Every change: update `CHANGELOG.md`, bump `VERSION`, run `node scripts/cli.mjs verify --skill` and `node scripts/test-sync.mjs`. Start by reading the lessons in `~/.northstar/inbox/`.
- A change to authority, autonomy, owner approvals, layout or the session routine is a major version, so projects ask before taking it.
- The public repo excludes `owner.local.json`, `.work/` and `.gitignore` itself (see the master's `.gitignore`).
- The idea notebook applies here too: read `.work/IDEAS.md` at the start and follow `references/15-ideas.md`. An idea built into the master becomes `applied`.
- Catalog upkeep: re-check entries when their "checked" date is older than three months; review new candidates with `references/11-skills.md` §7.
