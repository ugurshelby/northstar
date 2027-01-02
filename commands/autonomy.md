---
description: Show or change how independently the agent works
argument-hint: "[guided | balanced | autonomous, or your own words]"
---

Requested: $ARGUMENTS

The three levels are in `.agents/skills/northstar/rules/setup.md`, Install, step 4. With no request, explain them in one line each, say which one is active and recommend one. With a request, confirm in one line what changes, update `state.json`, `policies.autonomy` (limits for one area go to `AGENTS.md`, "Owner"), and add a line to the decisions file (see `rules/continuity.md`). What always needs the owner stays the same at every level.

If Northstar is not installed here (no `.agents/skills/northstar/state.json`), say so in one plain line and offer `/northstar:install`.
