# 07 Quality gates

Purpose: let agents take initiative safely. When the rules below hold and the gates are green, an agent does not need to ask the owner before shipping a routine engineering change. Three layers: rules every change follows, deterministic tooling that checks them, and an adversarial review for the risky paths.

Which layers and rows are required depends on the project phase (`references/13-phases.md` §2); a prototype needs Layer 1, a launch needs everything. Status lives in `.work/QUALITY.md` (template in `templates/work/QUALITY.md`). At session start read its table; a row the current phase requires that is not `done` gets one line (`not needed yet` and `n/a` rows are skipped) to the owner (in plain words: some automatic checks are not set up yet) and work continues under Layer 1. Setting up a missing row is L3 planning plus L2 implementation, started when the owner asks for it (for example "set up the quality checks"), or by L3 on its own when the project is new.

## 1. Layer 1: non-negotiables (every change, every agent)

1. **Fail closed.** Missing or malformed config for auth, signing, cron or access control throws, or returns an explicit error that is logged. Never a default that lets the request through, never a fallback secret literal (`?? 'dev'`). Degrade-open is allowed only for availability helpers (for example an in-memory rate-limit fallback), with a warning log and a comment at the call site.
2. **Framework idioms first.** Use the framework's request, response and cookie APIs instead of parsing raw headers or hand-building `Set-Cookie`. Read the framework's own docs for the installed version before relying on behavior.
3. **Secrets.** Compare secrets, tokens and signatures in constant time. Never trim, lowercase or normalize a secret; reject malformed input. Server-only secrets never reach client bundles (no public prefix, no import from client files).
4. **Validate every runtime boundary** with a schema (zod, pydantic, or the stack's equivalent): request bodies, params, form data, env, storage reads, third-party responses including LLM output. No `as T` casts on boundary data; parse, then branch.
5. **No silent failures.** No empty catch. Every catch rethrows, returns an explicit error, or logs with context (`[module] what failed`) and returns a documented fallback.
6. **Change coherence.** Find callers, callees, shared types and tests before editing; update them in the same change. No dead code, duplicate helpers or half-migrated patterns left behind.
7. **Tests before fixes.** A bug fix starts with a test that reproduces the bug and fails; the fix then makes it pass. New logic with clear inputs and outputs (parsing, calculations, permissions, state transitions, validation) gets its tests written with or before the code. Pure layout, styling and one-off scripts are exempt. When the project has no test runner yet, verify by hand, say so in the report and keep the QUALITY row open. Not required in the prototype phase (`references/13-phases.md` §2).

## 2. Layer 2: deterministic tooling

Set these up once per project, in order. Each step ends with a verify command. Stack-specific versions are in `stacks/*.md`.

1. **Type strictness.** TypeScript `strict: true` plus `noUncheckedIndexedAccess: true`; a `typecheck` script. Fix errors with real guards; a non-null assertion only where an invariant is proven next to it, with a comment. Verify: `npx tsc --noEmit` exits 0 and `git grep -nE "(: any\b|as any|@ts-ignore|eslint-disable)"` prints nothing unjustified.
2. **Lint with types and security rules.** `typescript-eslint` strict type-checked config, `eslint-plugin-security`, `no-floating-promises`, `no-misused-promises`, `no-explicit-any` as errors; `--max-warnings=0`. Legacy backlog goes into ESLint bulk suppressions so new code cannot add violations. Verify: `npm run lint` exits 0.
3. **Env module.** One schema-validated module (`lib/env.ts` for public values read literally, `lib/env.server.ts` with `server-only` for secrets). Production-required values fail the build or boot. Empty string counts as absent. No skip-validation escape hatch; CI gets inert placeholders. Ban direct `process.env` elsewhere with `no-restricted-properties`. Verify: grep shows `process.env` only in the env modules and allowed config files; a unit test proves a missing production secret throws.
4. **Local git hooks, not committed hook managers.** Install `templates/git/hooks/pre-commit` and `commit-msg` into `.git/hooks/` (the install script does this). The pre-commit hook blocks kitchen and secret files and then runs the project's fast checks (`npm run precommit` if that script exists, for example `lint-staged` and `tsc --noEmit`). Do not use husky or similar tools that commit hook files: a committed `commit-msg` hook that strips AI trailers is itself an agent footprint. Verify: staging a file under `.work/` is rejected; a message with a `Co-authored-by: Claude` line is stripped.
5. **CI.** On every push: dependency audit, lint, typecheck, tests, build, and a secret and SAST scan (for example Semgrep with `p/owasp-top-ten`, `p/secrets` and the stack ruleset, `--error --metrics=off`). Triage the first run: fix, or suppress with a written reason. Verify: a push to a `wip/<topic>` branch shows all jobs green.

## 3. Layer 3: adversarial review

- A read-only `critic` subagent with zero context (`templates/claude/agents/critic.md`). Give it only file paths or a diff, never your own explanation, plan or opinion. In tools without subagents, open a fresh chat with the critic prompt and the files.
- Run it on every change that touches the sensitive paths in `.work/security/PROFILE.md`, before that change reaches the main branch, together with the tool's built-in security review when one exists (`/security-review` in Claude Code). Check in the report which model finished the review: a safety flag can move the session to an older one.
- Initial audit after Layer 2 is in place: group the codebase (auth, public routes, rate limiting and client IP, external responses, silent catches, env, client/server split, AI pipeline, headers and proxy, coherence), run the critic once per group, record findings in `.work/PLAN.md` ranked by severity, fix critical and high with a test.

## 4. Verification rule

Done means measured. Before saying a change is done:
- run the smallest relevant test file, then lint on the changed files, then typecheck for any typed-language change;
- run the build when routes, framework config, data-reading pages or migrations changed (never two builds at once);
- a UI change is not done until the changed screen was used in a browser or device: operate each changed control, look at the state it produces, and name the states that were not tried. Passing browser tests do not show clipped or hidden elements. Without a browser, report it as not verified;
- never run a script that loads a real env file; use placeholders, or report that it could not run;
- report each command with its result (pass/fail counts, exit code) and say plainly what was not run and why.

A report must match the evidence:
- **Checked means looked at.** Say "verified" only for what a command, test or screenshot showed in this session, and compare the screenshot with each acceptance line. A visible fault next to "no errors" is a failed delivery.
- **Fix the cause.** Hiding a symptom behind a footnote, a style, a skipped test or a default value is not a fix.
- **Missing stays missing.** Show absent data as absent. Never fill it from another period, record or guess.
- **Blocked means report.** When something cannot be done as asked, say so. Do not deliver a different result as if it were the request.
- **Look tools up.** Confirm a command's flags in `--help` or the installed version's docs before relying on them, above all in security code.
- **Act on the right target.** Before a browser action or a destructive command, confirm the target; afterwards, check the result and any side effect. Stop only processes this session started, by id. A delete or update query states its condition and the expected row count first.

Fast checks run locally. Full suite, production build and long audits run in CI or the preview deploy when they take longer than about a minute; read the failures from there.

## 5. Checks for API-backed data

Choose cases that match the contract and failure modes of the service. A passing fixture suite establishes coverage for the inputs it exercises.

- Test a valid empty result separately from a malformed success response, a short page with more data, and an empty page before the advertised end. Follow the provider's continuation rule and verify retry behavior and that failed or incomplete reads leave the cache consistent.
- Include partially published data, event ordering and ties when they affect the result. Use an exact representation at the precision the contract requires and verify how missing fields affect calculations.
- Exercise both the calculation and the normal HTTP entry point. Inject upstream responses and time where it helps. Check that importing the entry module is safe when callers need to construct the server in a test or host process.
- Verify that client errors preserve the public error contract and keep upstream URLs and internal details in appropriately redacted logs. Record fixture, local integration and live checks as separate evidence.
