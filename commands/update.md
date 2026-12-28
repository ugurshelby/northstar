---
description: Update this project's Northstar copy to the latest release
---

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" sync --force "<project root>"` to see whether there is a newer release.
2. Tell the owner in plain words what it changes for this project and ask, unless they already said yes to this version.
3. After the yes, run the same command with `--accept=<that version>` in place of `--force` and continue with `.agents/skills/northstar/rules/setup.md`, Update, from step 3.
