# Workflow: INSTALL

For a new project or one adopted halfway. Run the guided installation in a session that qualifies for L3 under `references/01-operating-model.md` §3. The owner can designate a model and tool with experience on comparable projects for this scope. If the session lacks that authority, tell the owner in their language what the install needs and stop.

The owner's request to install (in any words) is the authorization for everything below, including restructuring kitchen files and deleting superseded rule files, unused design material and dead docs. It is not authorization to change application behavior, rewrite git history, push, or touch anything outside this project.

## 0. Safety net

1. `git status --short`. If the tree is dirty, do not commit, stash or discard the owner's work. Note the count in the install report and work around it: the install touches only kitchen files, ignore rules and hooks.
2. No git repository: continue without the git steps; the project is local-only.

## 1. Deterministic setup

The same command upgrades an older install, including one in `.agents/skills/project-os/`. In that case continue with `workflows/update.md` §2 instead of the steps below.

Needs Node 18 or newer (the separate `npx skills` CLI used in step 4a needs a newer Node; `references/11-skills.md` §5). With the Claude Code plugin, `/northstar:install` runs this step. Otherwise run from wherever this skill folder currently is (or `npx --yes --package github:ugurshelby/northstar northstar init <project root>` without a local copy):
```
node <skill folder>/scripts/cli.mjs init <project root>
```
It copies the skill to `.agents/skills/northstar/`, creates missing kitchen files from `templates/`, seeds `state.json`, writes `.gitignore` (listing itself) and the `.git/info/exclude` block, installs the local hooks, aligns the repo git identity with the owner, lists tracked kitchen files, and links skills into `.claude/skills/`. If the skill was dropped into the project as a folder, delete that carrier folder once the copy is in place.

## 2. Discovery

Use a read-only scout for wide reads; keep your own context small. Inventory:
- stack, package manager, runtime versions, framework major versions;
- commands that exist (typecheck, lint, test, build, dev, db), each marked fast (under about a minute) or LONG;
- CI, deploy target, database, connected tools (MCP servers, CLIs);
- every rule or instruction file for any agent: `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `.claude/**`, `.agents/**`, `.agent/**`, `.cursor/**`, `.cursorrules`, `.windsurfrules`, `.github/copilot-instructions.md`, `.github/instructions/**`, plus parallel systems such as `QUALITY_GATES_AND_AUDIT.md`, setup wizards, `docs/workflow/`, procedures files;
- docs: README, `docs/`, plans, logs, reports, archives, design docs, vendored skill copies;
- security facets (`security/SECURITY-REFERENCE.md` §2) and data classes (`references/03-security.md` §2), by name and location only, never values;
- git footprint: tracked kitchen files, agent-named branches, AI trailers or personal address in recent commit messages (report only; history is not rewritten).

Verify every claim against reality: commands exist in the manifest, paths exist, conventions match the code.

## 2a. Owner intake

One message to the owner, in their language and in plain words (`references/12-owner-layer.md`):
1. **The brief:** a five-line draft of `.work/BRIEF.md` built from discovery (goal, for whom, success, top features), and at most six questions for what is missing, each with an example answer.
2. **Autonomy:** explain what requires a decision and how often the agent reports at each level. Mention the hard limits that apply to every level, recommend one, and ask the owner to choose (§3 there).
3. **Phase:** the phase inferred from the evidence (`references/13-phases.md` §6), in one plain line to confirm.
4. **How to talk:** confirm the language, and ask how technical the conversation may be (`tech_level`), unless the owner's messages already make it obvious.

Write the answers to `.work/BRIEF.md` and `state.json` (`owner.language`, `owner.tech_level`, `policies.autonomy`, `project.phase`). 5. **Updates:** say that small Northstar releases install themselves at session start and that large ones are asked. An owner who prefers otherwise gets `policies.updates` set to `notify` or `off`.

"You decide" is a valid answer: fill the gaps with marked guesses. No answer at all: keep the draft with guesses marked, use `balanced`, `tech_level: none` and the inferred phase, continue the install, and list the open points in the report.

## 3. Decide and record

Fill `state.json` and the kitchen files:
- `project`, `languages` (keep what the project already uses for comments, README, commits and UI; default comments and README in the owner's language, rule files in English), `policies` (push and branching from existing practice; `ai_terms_in_commits: true` only when the product itself is about AI), `security.tier` and facets.
- `AGENTS.md` from the template: project facts, commands, structure, project rules (deduplicated, one line each), owner-only items, security tier. `CLAUDE.md` from the template. Pointer files for other tools present in the project (`GEMINI.md`, `.agents/rules/00-northstar.md`, `.cursor/rules/00-agents.mdc`, `.github/copilot-instructions.md`) from `templates/pointer.md`.
- Record where developer docs live in `AGENTS.md` Structure, and how sessions use `models/README.md` and `.work/logs/`. Reuse the project's existing documentation layout.
- Keep an existing upstream setting. For an installation from a persistent authorized Git checkout, record its path in `state.json` → `upstream.local_path`. For an authorized remote, save a credential-free URL in `upstream.repo` and use the normal Git credential store. Temporary CLI and plugin caches are unsuitable as persistent checkout paths.
- `.work/ARCHITECTURE.md` (one page), `.work/PLAN.md` (Now, any carried-over plan), `.work/DECISIONS.md` (carry over still-valid decisions), `.work/security/PROFILE.md` and `AUDIT.md`, `.work/QUALITY.md` with a measured baseline.
- Read the matching `stacks/*.md`; move its relevant rules into `AGENTS.md`.

## 4. Design (UI projects)

Follow `references/08-design.md` §1: inventory, direction, choose with `design/GUIDE.md` and `catalog/design.md`, write `.agents/skills/<project>-design/`, prune the rest, record, then `node .agents/skills/northstar/scripts/cli.mjs link-skills`. Design skills are installed in the next step, with the others.

## 4a. Skills

Follow `references/11-skills.md`: select from `catalog/bundles.md` and the catalog files for this project's type, stack and phase; send the owner one plain-language proposal (§4); install only what the owner approves, pinned to the reviewed commit (§5); wire the result into `AGENTS.md` → "Skills", the rules each skill changes, `state.json` and `.work/DECISIONS.md` (§6). When the owner is not available, write the proposal to `.work/OPEN.md`, finish the rest of the install, and say in the report that skills are waiting for approval.

## 5. Absorb parallel systems

One rule system per project. For every older rule file, runbook, wizard, guide or vendored library found in §2, classify each rule or section:
- KEEP: true and project-specific → `AGENTS.md` (rules), the project design skill (UI), `.work/` (plans, decisions, procedures), or `.work/QUALITY.md` (gate status);
- MERGE: duplicate of a northstar rule → drop the copy, keep the skill's version;
- FIX: partly wrong → correct against the code, then keep;
- DROP: stale, contradicted by the code or by northstar (for example rule files committed to git, committed hook managers that hold AI-trailer logic, agent-named branch conventions, tracked plan files) → delete.

Then delete the absorbed files and record each in `state.json` → `absorbed` ("QUALITY_GATES_AND_AUDIT.md → .work/QUALITY.md + AGENTS.md Security"). Old procedure files keep their trigger phrases: move the procedures into `.work/procedures.md` and list the triggers in `AGENTS.md`.

Move kitchen content that lives in the showcase (for example `docs/workflow/PLAN.md`, root `PLAN.md`, `tasks/`, `logs/`) into `.work/`. Then untrack what git still tracks:
```
node .agents/skills/northstar/scripts/cli.mjs untrack
```
Commit the untracking alone, with a neutral message (`chore: stop tracking local tooling files`). Push follows `policies.push`.

## 6. Clean

Delete without asking: stale or duplicate docs, notes and plans, unreferenced reports, archive folders whose content git history already holds, generated junk, empty directories, superseded rule files. When unsure whether something is live, keep it and add it to `.work/OPEN.md`. Never delete source code, tests, migrations, user assets, `LICENSE`, lockfiles, `.env*` files or anything outside the project. Log each deletion with a one-line reason.

## 7. Specialize this copy

`references/10-self-update.md` §2: delete unused stack profiles, design material and references from `.agents/skills/northstar/`. Set `state.json` → `version`, `installed`, `updated`.

## 8. Verify

```
node .agents/skills/northstar/scripts/cli.mjs verify
```
Plus: every command named in `AGENTS.md` runs (fast ones only); `git status --short` shows only intended changes; no secret values in any file written; re-read `AGENTS.md` as a fresh L0 worker and fix gaps.

## 9. Report

Write the install summary to `.work/logs/<today>.md` (stack and commands, files created, rules merged or dropped, files deleted, security tier and findings by rule ID and location, git footprint found). Tell the owner in plain voice (`references/12-owner-layer.md` §7), in at most 10 lines:
1. Serious security risks found, if any.
2. What the project now has, in outcome terms ("every change is checked before it's saved", "your plan and decisions are kept in one place").
3. The brief as understood, the phase, and the autonomy level in effect.
4. What was not verified.
5. Decisions waiting for the owner, the skill proposal among them, each with a recommendation.
6. The owner's own steps, numbered.
