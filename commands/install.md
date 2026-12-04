---
description: Install Northstar in this project (rules, brief, autonomy, phase, hooks)
argument-hint: "[anything the agent should know first]"
---

Install Northstar in the current project.

1. If `.agents/skills/northstar/state.json` already exists, Northstar is installed: say so in one line and offer `/northstar:status` instead. If `.agents/skills/project-os/` exists, run `/northstar:update` instead.
2. Confirm this session qualifies for L3 under the plugin's `references/01-operating-model.md` §3. If it lacks that authority, tell the owner what the setup needs and stop.
3. Run the deterministic setup:
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" init "<project root>"`
4. Continue with `.agents/skills/northstar/workflows/install.md` from step 2 (discovery, owner intake, rules, design, skills, verify, report). The owner's notes for this install: $ARGUMENTS
