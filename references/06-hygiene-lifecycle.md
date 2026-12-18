# 06 Project hygiene and lifecycle

## 1. Standard layout

```
<project>/
├─ README.md, LICENSE, .env.example          showcase
├─ src/ | app/ | lib/ | components/ ...      showcase (stack-specific)
├─ tests/, scripts/, docs/                   showcase (scripts = permanent project tooling only)
├─ package.json + lockfile, configs          showcase
├─ .github/workflows/                        showcase
│
├─ .gitignore                                kitchen (lists itself)
├─ AGENTS.md                                 kitchen: canonical project rules, all agents
├─ CLAUDE.md                                 kitchen: @AGENTS.md + Claude-only notes
├─ GEMINI.md                                 kitchen: pointer for Antigravity / Gemini
├─ .agents/
│  ├─ rules/00-northstar.md                 kitchen: Antigravity workspace rule (pointer)
│  └─ skills/
│     ├─ northstar/                         kitchen: this skill, specialized (state.json)
│     ├─ <project>-design/                   kitchen: project design language (UI projects)
│     └─ <installed skills>/                 kitchen: approved external skills (references/11-skills.md)
├─ .claude/
│  ├─ skills/<name> → .agents/skills/<name>  kitchen: junctions, one per skill
│  ├─ agents/ scout.md architect.md critic.md
│  └─ settings.json
└─ .work/                                    kitchen
   ├─ PLAN.md  DECISIONS.md  OPEN.md  ARCHITECTURE.md  QUALITY.md
   ├─ tasks/   NN-title.md (worker tasks)
   ├─ logs/    YYYY-MM-DD.md
   ├─ reports/ audits, measurements, research
   ├─ security/ PROFILE.md  AUDIT.md  audit-YYYY-MM-DD.md
   └─ scratch/ temporary scripts and outputs (emptied after use)
```

The project root holds only standard files. Any other markdown goes to `docs/` (public) or `.work/` (kitchen).

## 2. Kitchen files and their owners

| File | Content | Who edits |
|---|---|---|
| `AGENTS.md` | Project facts, commands, structure, project rules, worker rules. Max ~150 lines | L3 |
| `CLAUDE.md` | `@AGENTS.md` import, roles, subagents, context discipline. Max ~80 lines | L3 |
| `.work/ARCHITECTURE.md` | One page: components, data flow, boundaries, key decisions | L3 |
| `.work/DECISIONS.md` | Append-only: `YYYY-MM-DD \| decision \| why \| rollback` | L3 |
| `.work/PLAN.md` | Now, Handoff, current plan with checkboxes | L3 writes, L2 ticks |
| `.work/OPEN.md` | Blockers and questions from non-L3 agents | anyone appends, L3 clears |
| `.work/QUALITY.md` | Gate status table (`07-quality-gates.md`) | L3/L2 after a measured run |
| `.work/tasks/NN-*.md` | One scoped worker task | L3 |
| `.work/logs/YYYY-MM-DD.md` | Measured facts per task: commands, results, counts, what changed, what is open | everyone |

## 3. Logs

- Write the log at the end of every session with project work, including findings from a read-only review, verification and blocked work. Create the day's file if missing, then append one entry per task. Keep earlier entries.
- Record the task, changes or findings, checks and actual outcomes, remaining work, and model and effort if known. Include safe command names and result summaries. Keep credentials, personal data and raw output that could contain them out of the log.
- Project session logs belong in `.work/logs/`. Application logs follow the project's runtime and deployment conventions.
- Delete log files older than 15 days. Git history and DECISIONS are the long-term record.

## 4. Plans

`.work/PLAN.md`:
- **Now**: one or two lines on where the project stands and the next step.
- **Handoff**: filled when a session stops mid-work (`01-operating-model.md` §6); cleared when picked up.
- **Plan**: goal (max 2 lines), out of scope, steps as checkboxes (files, exact change, interfaces, how to verify, optional `Run: <model>/<effort>`), acceptance criteria, stop conditions.

A step is ticked only after its verify command passed. A finished plan is reset to the empty template after its log entry; git history and the log are the archive. Long-lived roadmaps may live in `.work/ROADMAP.md`; one live checklist, never several competing ones.

## 5. Continuous housekeeping

At session start, use the project's documented locations to identify the developer pages relevant to the task. Compare their relevant claims with the code and checks. Record unrelated drift in the plan or open items for follow-up. Use the existing documentation layout when adding developer guidance.

In the same change:
- a change that makes a doc false updates that doc (README, `docs/`, `.env.example`, `AGENTS.md`, `.work/ARCHITECTURE.md`);
- a new env variable gets its name, with an empty value, in `.env.example`;
- a new file type or folder is checked against the ignore rules before the first commit.

At the end of a task:
- delete temporary scripts and outputs from `.work/scratch/`; never leave one-off scripts in `scripts/`, `src/` or the root;
- remove dead code you made dead (callers checked with `git grep`, tests updated);
- remove dependencies that are no longer imported.

Periodically (OPERATE mode housekeeping, or when the owner asks for a check-up):
- unused exports and files (`npx knip` or the stack equivalent, read the report before deleting);
- stale docs and reports (summarize what still matters into DECISIONS or the reference, delete the rest; reports older than 30 days go);
- old branches (`04-git-showcase.md` §6);
- duplicate helpers and half-finished migrations to a new pattern.

Deleting: when unsure whether something is still live, keep it and write the question to `.work/OPEN.md`. Every deletion of a non-trivial file gets a one-line reason in the day's log.

## 6. Parallel systems

One rule system per project. Older or parallel ones (a separate quality-gate runbook, a setup wizard, a second rules file for another tool, vendored skill libraries, design guides that duplicate the project design skill) are absorbed at install: valuable, still-true content moves into `AGENTS.md`, the project design skill or `.work/`, and the old file is deleted. See `workflows/install.md` §5.
