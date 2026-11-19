# Quality gates status

See `.agents/skills/northstar/references/07-quality-gates.md`. Update a row only after its verify command passed. Rows required in the current phase: `.agents/skills/northstar/references/13-phases.md` §2; a row the phase does not require yet is `not needed yet`; a row that does not fit the project type is `n/a` with a reason.

| Gate | Status | Verified (date, commit) |
|---|---|---|
| L2.1 Type strictness | not started | |
| L2.2 Lint with types and security rules | not started | |
| L2.3 Env module | not started | |
| L2.4 Local git hooks (pre-commit, commit-msg) | not started | |
| L2.5 CI (audit, lint, typecheck, test, build, SAST and secrets) | not started | |
| L3 Initial adversarial audit | not started | |
| Tests: logic and fix-first | not started | |
| Tests: end-to-end on core flows | not needed yet | |
| Security: full audit for the tier | not needed yet | |
| Performance budgets | not needed yet | |
| Accessibility | not needed yet | |
| Errors, uptime, usage numbers | not needed yet | |
| Backups and rollback | not needed yet | |
| Legal and privacy | not needed yet | |
| Docs (README, .env.example) | not started | |

## Measured baseline
<counts at install: type errors with strict flags, lint findings, any/ts-ignore escapes, empty catches, direct env reads, boundary casts>
