---
description: Add a feature or change to the brief and build it
argument-hint: "<what you want, in your own words>"
---

The owner wants: $ARGUMENTS

Handle it as the "new feature or change" intent in `.agents/skills/northstar/references/12-owner-layer.md` §5: restate it in one line, place it in `.work/BRIEF.md` with a priority and a "done when" line written from the user's side, give a rough size, then plan and build it within the autonomy level in `state.json`. If it contradicts the brief, name the conflict and ask. Finish with a report that has proof (§6-7).

If Northstar is not installed here (no `.agents/skills/northstar/state.json`), say so in one plain line and offer `/northstar:install`.
