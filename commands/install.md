---
description: Install Northstar in this project
argument-hint: "[anything the agent should know first]"
---

Install Northstar in the current project. The owner's request is the yes for this.

1. If `.agents/skills/northstar/state.json` exists, it is already installed: say so and offer `/northstar:status`. If `.agents/skills/project-os/` exists, use `/northstar:update`.
2. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" init "<project root>"`.
3. Continue with `.agents/skills/northstar/rules/setup.md`, Install, from step 3. The owner's notes: $ARGUMENTS
