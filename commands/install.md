---
description: Install Northstar for this project or the whole machine
argument-hint: "[anything the agent should know first]"
---

Install Northstar. Read Northstar and the existing setup first and write nothing until the owner approves the plan. Rule, settings, memory and hook files never change unasked. The owner's notes: $ARGUMENTS

1. Ask one first question: **only this project, or the whole machine?**
2. **Whole machine:** run `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" global`, read the rule files and skill and settings locations of every tool found (never secrets), show contradictions, scope and proposals, explain backups and `global --undo`, and apply only what was accepted with `global --yes --tools=...`. Report the result and stop.
3. **This project:** if `.agents/skills/northstar/state.json` exists, say so and offer `/northstar:status`, then stop. If `.agents/skills/project-os/` exists, use `/northstar:update` and stop. Otherwise inspect the project, run `node "${CLAUDE_PLUGIN_ROOT}/scripts/cli.mjs" init "<project root>" --plan` (prints the plan, writes nothing), show the plan with backup and `undo` details, ask about `docs/` (git or local), `.work/` (or `--no-work`), brief/phase/independence and each Northstar skill one by one, then apply only what was accepted with `init "<project root>" --yes` and the chosen flags.
4. After a successful project install, resume Install in `.agents/skills/northstar/rules/setup.md` at "Fill `AGENTS.md`" in step 5, then finish steps 6 to 8.
