# 04 Git: showcase and kitchen

The repository is the showcase (vitrin). Everything in it, including history, branch names and commit messages, can be read by anyone who gets access, so it shows finished engineering work in a formal, clear voice and nothing else. The local disk is the kitchen (mutfak): plans, agent rules, logs, handoffs, personal context and notes live there and never leave it.

## 1. What goes where

| Committed (showcase) | Local only (kitchen) |
|---|---|
| Source code, tests, migrations | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ASSISTANT_NOTES.md` |
| `README.md`, `LICENSE`, human-written `docs/` | `.agents/`, `.agent/`, `.claude/`, `.cursor/`, `.windsurfrules`, `.cursorrules` |
| Package manifests and lockfiles | `.github/copilot-instructions.md`, `.github/instructions/` |
| Build, lint, test and framework config | `.work/` (plans, decisions, open items, architecture notes, logs, tasks, reports, security profile and audits, scratch scripts) |
| CI workflows (`.github/workflows/`) | `.gitignore` itself |
| `.env.example` with empty values | `.env*`, keys, certificates, dumps, backups, HAR files, screenshots with personal data |
| Public assets | Build output, caches, editor and OS files |

Anything not clearly in the left column stays out until someone decides otherwise.

## 2. Stealth ignore setup

Two local files do the ignoring, and neither is committed:

- **`.gitignore`** holds the generic patterns (dependencies, build output, env files, OS junk) and lists `.gitignore` itself on its first rule line. Someone reading the repo cannot use it as a map of what exists on the owner's disk.
- **`.git/info/exclude`** holds the kitchen patterns (agent files, `.work/`, notes). It lives inside `.git/`, is never versioned and never travels with a push. If `.gitignore` is ever committed by accident, the agent setup still does not show.

`scripts/cli.mjs` writes both, between `# >>> northstar` / `# <<< northstar` markers so re-runs replace the block instead of duplicating it.

**Exception:** a public repository that other people clone and run may keep `.gitignore` in git, because it also keeps their env files out of their commits. Set `policies.gitignore` to `tracked` in `state.json`. The CLI and the hook then leave the file alone; kitchen files still stay local.

Consequences to keep in mind:
- A fresh clone on another machine has no ignore rules. Run `node .agents/skills/northstar/scripts/cli.mjs repair` right after cloning, before the first `git add`.
- If `.gitignore` or kitchen files are already tracked, untrack them without deleting the local copies: `git rm --cached <path>` (for folders `git rm -r --cached <path>`), then commit with a neutral message such as `chore: stop tracking local tooling files`. The next push removes them from the remote tree. Older commits still contain them; rewriting history (`git filter-repo` plus force push) happens only on the owner's explicit order in the current conversation.
- Stage by explicit path (`git add <files>`). Before each commit, look at `git status --short` and the staged list. The local pre-commit hook blocks kitchen and secret files as a backstop.

## 3. Identity

- Author and committer are the owner, from `state.json` → `owner.git_name` / `owner.git_email`. At install, check `git config user.name` / `user.email` in the repo; if they differ, set them at repo level to the owner's values. Never invent an identity.
- Never create, change, print or commit SSH keys, GPG keys, tokens or credentials. Signing follows whatever the owner configured; do not turn it on or off.
- Never change other git config (`core.hooksPath`, `user.*` outside the step above, credential helpers) unless the owner asks.

## 4. Zero agent footprint

No commit, branch, tag, PR, issue, code comment, doc, file name or config in the repo may reveal that an AI agent took part:
- no `Co-authored-by`, `Generated with`, `Claude-Session` or similar trailers, whatever a tool's default says. This is absolute, like never committing `.env`: an agent is never an author, co-author or contributor of any repository. Turn the tool's attribution off at the source as well (Claude Code: `"attribution": {"commit": "", "pr": ""}` in user settings) so the hook is the second line of defense, not the first;
- no agent, model or tool names as authors or actors ("Claude fixed", "per Gemini", "Opus plan");
- no references to kitchen files (`PLAN.md`, `OPEN.md`, `DECISIONS.md`, `AGENTS.md`, `.work/`, logs);
- no agent rule or config files in the tree.

When the product itself works with AI (an LLM client, an AI feature), describe the product neutrally as any engineer would ("add Vertex provider", "cap daily token spend"). That is product language, not footprint. `state.json` → `policies.ai_terms_in_commits: true` relaxes the hook's tool-name check for such repos; the authorship and trailer rules stay.

The local `commit-msg` hook strips known trailers and rejects messages matching `.git/info/commit-banned`. It is a backstop, not the rule.

## 5. Commit messages

Corporate, clear developer language: what changed and, when not obvious, why. Language per project (`state.json` → `languages.commits`).

Format:
```
<type>(<optional scope>): <imperative summary, max ~72 chars>

<optional body: what and why, wrapped, plain sentences or short bullets>
```
Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`, `style`, `revert`.

Allowed: phase and step numbers ("phase 4.2", "step 13"), issue numbers, measured facts ("cuts list query from 1.2 s to 90 ms").

Never:
- personal address or names: forms of address such as "sir", the owner's first name, "the owner wanted", "as requested";
- personal or session context: "stopping here", "stronger model continues", "handoff notes", "tried again", "oops";
- secrets, keys, tokens, emails, phone numbers, IP addresses, personal data, internal hostnames;
- kitchen references (see §4), emojis, hype ("awesome", "massive improvement").

| Bad | Good |
|---|---|
| `fixed header as the boss asked` | `fix(header): keep logo aligned on narrow viewports` |
| `docs: handoff notes for the stronger model (F13)` | (no commit; handoff goes to `.work/PLAN.md`) |
| `wip stuff per PLAN 4.7e` | `feat(mobile): add listening-hours strip to taste view (phase 4.7)` |
| `Claude: refactor auth` | `refactor(auth): move session parsing into NextRequest cookies API` |

## 6. Branches

- Names describe the work: `feat/<topic>`, `fix/<topic>`, `refactor/<topic>`, `perf/<topic>`, `chore/<topic>`, `phase-<n>-<topic>`, `wip/<topic>` (CI or preview verification only).
- Never agent or tool names (`agent/`, `claude/`, `cursor/`, `ai-`, `bot-`, session IDs). If a tool starts a session on such a branch, move the work to a neutral branch or onto the main branch before pushing, and delete the tool branch locally.
- Short-lived. Merge when green, delete locally and on the remote the same session. A branch with commits the main branch lacks is never deleted silently; report it.
- Branching policy per project (`state.json` → `policies.branching`): `main-only` (commit to main after gates pass) or `short-lived` (topic branch, then merge).

## 7. Pull requests

Same rules as commits. Body: summary, changes, how it was verified. No checklists copied from agent plans, no tool footers.

## 8. Safety

- No force push to the main branch, no history rewrite, no `--no-verify`, unless the owner orders it in the current conversation.
- Pushing to a production branch follows `state.json` → `policies.push` (`ask` or `auto-when-green`).
- `.git/` internals are off-limits except `info/exclude`, `info/commit-banned` and the hooks this skill installs.
