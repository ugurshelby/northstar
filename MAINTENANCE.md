# Maintaining Northstar

Northstar is free and public under MIT. Projects follow its releases, so a release has to be small, checked and worth having.

## The weekly round

1. **Collect.** The research reports of the week and the lessons in `~/.northstar/inbox/` that projects sent.
2. **Check.** Open the source of every claim that would change a rule or a recommendation. Look for models and versions newer than the report. Vendor claims, single user reports and secondary summaries are labelled and never become a rule alone.
3. **Decide.** Sort each item: rule, model evidence, catalog entry, test idea, or left out. Write the reasons for what was left out in the private decision log.
4. **Apply.** Extend the file that owns the topic. A finding that moves a job to another model changes [models/ROUTING.md](models/ROUTING.md) and the model's profile together. Add a "Projects:" line to the changelog when installed projects have to change their own files.
5. **Release.** Bump the version, run `node scripts/cli.mjs verify --skill` and `node scripts/test-sync.mjs`, commit, wait for CI on `main`, then tag. A project installs tags only, so nothing reaches it before this step.

## Version numbers

| Change | Version | What a project does |
|---|---|---|
| Evidence, catalog facts, wording, fixes | patch | Updates by itself |
| A new rule, reference, skill or command that fits the current way of working | minor | Updates by itself |
| A change to authority, autonomy, owner approvals, file layout or how a session runs | major | Asks its owner first |

## What is public and what stays local

| Public repository | This machine only |
|---|---|
| Rules, workflows, templates, scripts, catalog, model guidance, design library | Raw research reports and decision notes (`.work/intake/`) |
| Showcase results with their conditions | Raw benchmark runs and judging material (`model-test/`) |
| Changelog and releases | Plans, idea notebook, owner settings, the lesson inbox |

A name, path, address or private project never goes into a public file. `propose` checks lessons for these before they reach the inbox; the maintainer reads them again before a release.

## Pulling a release back

Projects never move to an older version. Publish the fix as the next patch release; running projects pick it up at their next daily check. An owner who needs calm sets `policies.updates` to `off`.
