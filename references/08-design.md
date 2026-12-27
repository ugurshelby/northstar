# 08 Design integration

For projects with a user interface. A non-UI project skips this file and the install deletes `design/` from the project copy.

The aim: each project ends up with one design language of its own, written as a project design skill, plus only the external design skills it actually uses, installed from their source. Nothing else from the library stays in the project.

Sources:
- `design/GUIDE.md`: which library doc serves which decision, and how design skills combine.
- `design/library/`: design docs (principles, UX laws, platform rules, design-system architecture, colour, typography, styles, techniques, trends).
- `skills/signature-ui/SKILL.md`: Northstar's own interface patterns (press feedback, column chart, toggles and ranked list, flowing strip, image archive, lit background, progressive blur). Nothing to install; the project's language decides colour and type.
- `catalog/design.md`: external design and motion skills (direction, references, animation), with fit notes. They are installed through `references/11-skills.md`, never copied into this skill.

## 1. Install procedure (L3)

1. **Inventory what exists.** Current UI code (tokens, global CSS, Tailwind config, component library), existing design docs (`docs/design/`, `design/`, a `DESIGN.md`), vendored skill copies in `.agents/skills/`, `.claude/skills/` or a skills folder under the project's own design directory. Note what the live UI already does; reality beats docs.
2. **Find the direction.** Start with the owner's written design rules, the existing UI, then the brief, audience and platform. If the owner's preference is unsettled, ask once whether to keep the current design, refine it or choose a new direction. For a new direction, show a few concrete choices for visual tone, density, type and colour. Record the chosen direction. Preserve binding project rules until the owner changes them.
3. **Choose, using `design/GUIDE.md` and `catalog/design.md`:**
   - at most one aesthetic-direction skill, or none when the project already has its own language;
   - interaction-physics and gesture skills only for touch- or spring-heavy UI;
   - process skills only when the project will use them (motion review for any UI with motion, the animation build and audit skills for motion-heavy products, library pickers when the stack matches);
   - the library docs that inform the decisions above.
   The design skills chosen here go into the skill proposal (`references/11-skills.md` §4) together with the rest; nothing is installed before the owner approves.
4. **Write the project design skill** at `.agents/skills/<project>-design/` from `templates/agents/skills/project-design/SKILL.md`: foundations (colour roles, type scale, spacing, radius, elevation), tokens with their real file locations, components and their states, motion rules, layout contract, copy rules, explicit do and don't lists, and which other skills are active. Put adapted excerpts of library docs the project relies on under its `references/`, rewritten for this project's tokens; do not copy whole generic docs.
5. **Overrides, not edits.** Where an approved design skill disagrees with the project language, write the rule that wins under "Project overrides" in the project design skill and in `AGENTS.md` → "Skills". Installed skill files stay untouched so updates stay clean.
6. **Prune.** Delete from the project: copied or vendored design skills found during inventory (replace them with installs from the source when still wanted), design docs that the project design skill now covers, old design guides with broken references. From the project copy of this skill, delete the `design/library/` files not referenced by the project design skill; keep `design/GUIDE.md` for later re-evaluation.
7. **Record** in `state.json` → `design`: direction, project skill name, the design skills in use, date. Add one line to `AGENTS.md` → "Project rules": "Design authority: `.agents/skills/<project>-design/SKILL.md`."
8. **Links.** Run `node .agents/skills/northstar/scripts/cli.mjs link-skills` so the project design skill in `.agents/skills/` is visible to Claude Code under `.claude/skills/`.

## 2. Working rules after install

- The project design skill is the authority for UI work. External design skills apply only where it does not speak.
- Only one aesthetic direction is ever active. A new direction is an owner decision and replaces the old one (update the design skill, remove the old skill through `references/11-skills.md` §8).
- No raw colour, spacing or font values in components; tokens only.
- Every component defines default, hover/focus, active, disabled, loading, empty and error states where they apply.
- Run the project's UI audit (viewports, contrast, reduced motion, touch targets) before calling a UI change done.
- For a reference-driven component, specify which geometry, spacing, hierarchy, colour and lighting the reference defines. Write the interaction requirements separately, including input states, drag tracking, limits, release and keyboard behavior where applicable.
- Compare the result with the reference at the intended viewports and use the component in a browser. Check touch on a suitable device when touch behavior matters and report device coverage with the result. When comparing variants, judge reference fidelity, visual quality, interaction and responsiveness independently.
- When the design language changes, update the design skill in the same change.
