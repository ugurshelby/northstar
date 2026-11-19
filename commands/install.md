---
description: Install Northstar in this project (rules, brief, autonomy, phase, hooks)
argument-hint: "[anything the agent should know first]"
---

Install Northstar in the current project.

1. If `.agents/skills/northstar/state.json` already exists, Northstar is installed: say so in one line and offer `/northstar:status` instead. If `.agents/skills/project-os/` exists, run `/northstar:update` instead.
2. Run the deterministic setup:
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" init "<project root>"`
3. Continue with `.agents/skills/northstar/workflows/install.md` from step 2 (discovery, owner intake, rules, design, skills, verify, report). The owner's notes for this install: $ARGUMENTS

The install needs a strong model (L3). If you are not one, tell the owner that in one plain line and stop.
