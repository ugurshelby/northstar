---
description: Update this project's Northstar copy to the latest release
---

Rule, settings, memory and hook files never change unasked.

1. Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" sync --force "<project root>"` to see whether there is a newer release (`init "<project root>" --plan` previews without writing).
2. Read the changelog between versions, tell the owner in plain words what changes for this project, and wait for their yes (unless they already said yes to this version).
3. After the yes, run the same command with `--accept=<that version>` in place of `--force` and continue with `.agents/skills/northstar/rules/setup.md`, Update, from step 3: propose each "Projects:" edit before applying, offer to replace old skill names (`appshot`, `design-foundations`, `signature-ui`, `orchestrator`) with the new ones (removing old copies only after a yes), and, if the project uses `.work/`, ask before moving `.work/DECISIONS.md` into `docs/decisions.md` while keeping any existing `docs/` layout.
