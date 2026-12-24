---
description: Update this project's Northstar copy to the latest release
---

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" sync --major "<project root>"`. It fetches the latest release, updates the project copy and moves an old `.agents/skills/project-os/` install. The owner's request is the approval for a new major version.

Then follow `.agents/skills/northstar/workflows/update.md` §2 and tell the owner in two plain lines what changed for them.
