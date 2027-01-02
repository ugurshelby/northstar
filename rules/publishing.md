# Publishing: git, public text, releases

## Two places

The repository shows finished work. The machine keeps the workshop.

| Goes into git | Stays local |
|---|---|
| code, tests, migrations, lockfiles, build and CI configuration | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.agents/`, `.claude/`, `.cursor/`, other agent files |
| README, licence, documentation for readers (`docs/` when `policies.docs` is `git`) | `.work/`: brief, plan, logs, reports, security notes (`docs/` when `policies.docs` is `local`) |
| `.env.example` with empty values | `.env*`, keys, certificates, dumps, recordings, private screenshots |

The CLI keeps the local list in `.git/info/exclude` and in local hooks. A `.gitignore` that git tracks is never written: missing ignore lines go to `.git/info/exclude` only when `git check-ignore --no-index` says the name is not already ignored. An untracked `.gitignore` lists itself. A team's `.gitignore` and `AGENTS.md` that were in git before the install stay there (`policies.gitignore`, `policies.agents_md`: `tracked`). `policies.docs: "local"` excludes `/docs/` only when nothing under `docs/` is tracked; otherwise the CLI prints a note. Change any policy in `state.json` and run `repair`. A hook the project already has is left alone, and so is a hook folder outside `.git`: Northstar's commit check is then not active, so look at the staged list with extra care or ask the owner about combining them. A fresh clone has neither hooks nor local files: preview with `init <project> --plan` and apply with `init <project> --yes` after approval. When a local file is already in git, `untrack` removes it from git and keeps the copy; older commits still contain it.

A repository that already shares its agent files on purpose keeps them. Ask before changing that.

## Commits, branches, pushes

- Stage files by name and look at the staged list. The owner is author and committer. Do not change the git identity, keys or signing.
- `<type>(<scope>): <what changed>`, in the project's commit language, with the reason in the body when it is not obvious.
- No agent, model or tool as an author or actor; no plan or local file names; no personal remarks ("as requested", "handoff"); no secrets or private addresses. Describing the product's own AI features is fine.
- Branch names describe the work, never the tool or session.
- `policies.push`: `ask` means one yes per push. `auto-when-green` covers ordinary pushes only. A release, a force push, rewriting history, skipping hooks or deleting unmerged work always needs its own yes.

## Public text

Write as the engineer who built it, for a colleague. Say what it is, how to run it today, and what does not work yet. Prefer a number or an example to an adjective. Leave out claims nobody measured. Turkish and other languages get their own natural text, not a translation of English phrasing. Check quotes and facts against the source.

Comments explain why, and warn about what would surprise the next reader. They do not retell the code or mention agents and plans.

A change that makes a document wrong updates that document.

## Launch list

Show the owner a short go or no-go list. A no-go needs a fix or the owner's written acceptance in the decisions file (see `continuity.md`). An ordinary release checks the first four lines.

1. Every "must" feature meets its "done when" line, with proof; the main flows were used on a phone and a desktop.
2. `security.md` was applied and no serious finding is open.
3. The way back to the previous version is written down and was tried.
4. Settings and secrets exist in production; test and live data are separate.
5. Someone is alerted when it breaks.
6. Backups run and a restore was tried, when there is data to lose.
7. Pages load fast on an ordinary phone, work with a keyboard, and have titles and descriptions.
8. Privacy text, terms, consent, paid plans, spending limits, domain and announcement: decided by the owner.

After the release, open the live version and check that it is the one you meant to publish.
