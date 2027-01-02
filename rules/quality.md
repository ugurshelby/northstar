# Quality: what "done" means

## Before saying it is done

- Go through the request line by line and mark each part done, missing or not tried. With a part missing, the work is not done.
- Run the smallest check that can fail for this change, then the project's fast checks. Run the build when routes, configuration, dependencies or migrations changed. Checks that take long run in the background or in CI.
- A project with a non-obvious run or test path gets a short project `verify` skill: build, run, try to break it, and write what ran and the result.
- Fix the cause. A hidden warning, a skipped test, a default value or a footnote is not a fix.
- Missing data stays visibly missing. Never fill it from another record, period or guess.
- For a bug, reproduce it first. From the MVP on, keep the reproduction as a test.
- Measure before and after when the claim is about speed or cost, under the same conditions, and open the result file before quoting it.
- Look up a flag you are not sure of in the command's help or source before relying on it, above all in security code.

**Screens.** Use the changed screen in a browser: operate every changed control, look at the state it produces, try a phone width and the keyboard. Compare the picture with the request, not with your memory of the code. A passing browser test does not show a clipped or hidden element. Without a browser, say it was not seen.

**Outside data.** Test an empty result, a malformed success response, a short page that is not the last one, a failed page in the middle and a retry. A failed read must not be cached as a good one. Public errors do not carry upstream addresses or internals.

**Proof for the owner.** Something they can check without reading code: a screenshot, a link to try, or one plain sentence about what was tested and what happened.

## Code that fails safely

- Missing or broken configuration for sign-in, signing or access stops the request. It never lets it through, and there is no fallback secret.
- Validate what crosses a boundary: requests, environment values, stored data, third-party and model output.
- No empty catch. An error is handled, returned or logged with enough context to find it.
- A change covers its callers, types, tests and documents together. No half-finished switch to a new pattern.
- When a much-requested cache entry expires, join requests for the same key into one query and clear the pending entry on failure; across several servers use a shared lock or refresh in the background.

## Risky changes

- **Database.** Schema changes are new migration files; an applied one is never edited. Where a live database exists and you may read it, look at its schema first. Try the migration on a copy. A step that drops, narrows or mass-updates needs the exact objects, the row counts, a tested way back and the owner's yes, and runs alone.
- **Bulk deletes and updates.** List the targets and the count first. Stop when the number is a surprise.
- **Undo.** A tool's own undo may not cover files changed through the shell. Make sure a commit or a copy exists before a wide change.
- **Running programs.** Stop only what this session started.
- **Sensitive paths** (see `security.md`): an independent review before the change reaches the main branch. `.claude/agents/critic.md` is a ready reviewer; give it the diff, not your opinion.

## How much is enough

The phase is in `state.json`. Name it in `AGENTS.md` too.

| Phase | Enough to call it done |
|---|---|
| idea | the owner agrees with the brief; no product code |
| prototype | the main flow works and was shown; no secrets in code, no real personal data or payments; throwaway parts are marked |
| mvp | each "must" feature meets its "done when" line; logic has tests; type check, lint and tests run on every push; `security.md` applied to what exists |
| launch | the launch list in `publishing.md`, and the owner's yes |
| maintain | nothing that worked is broken; a bug that reached users gets a test |

Propose the next phase when the current one is met. Going public is always the owner's decision. A check that does not fit the project is left out with a one-line reason.

`.work/QUALITY.md` keeps the state of the checks and the measured baseline once the project has them. When `policies.work` is `none`, report them in the reply (`continuity.md`).

## Decide early, because it is expensive to change

Who owns each record and who may read it; ids, time zones and money as whole units; schema changes as files; one validated place for configuration; limits on every list. Leave caches, queues, extra services and abstractions until a measurement or a second real use asks for them.

For features that call a model: use a rule or a query where that is enough, choose the smallest model that passes real examples, keep the model name in one place, and log tokens and cost per call.
