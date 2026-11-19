---
description: Update this project's Northstar copy to the plugin's version
---

Update the project copy following `.agents/skills/northstar/workflows/update.md` (or `.agents/skills/project-os/` for installs before 4.0.0). Use this plugin as the master: `${CLAUDE_PLUGIN_ROOT}`. For an old project-os install, start with `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" repair "<project root>"`, which moves it in place. Tell the owner in two plain lines what changed for them.
