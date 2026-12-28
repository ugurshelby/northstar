---
name: design-foundations
description: Practical UI design rules, direction choices, token systems, measurable web and mobile checks, and state and motion limits. Use when picking a visual direction, setting up or retrofitting a design system, fixing an ugly or cluttered screen, auditing accessibility and layout, or documenting a project's design language. Trigger on phrases like "choose a design direction", "set up a design system", "clean up this UI", "why does this screen look bad", or in Turkish "tasarım yönü seç", "tasarım sistemi kur", "arayüzü toparla", "bu ekran neden kötü duruyor".
---

# design-foundations

This skill guides UI decisions without locking a project into one fixed look.

## Two kinds of content

Every item in this skill is either a **CHECK** or a **CHOICE**. Keep them separate in your code and when presenting options to the owner.

- **CHECKS** are measurable rules from public standards or platform guides (WCAG 2.2, HTML Living Standard, Core Web Vitals, Apple HIG, Material Design 3). Test them and fix failures.
- **CHOICES** are taste: style, colour mood, density, type voice, and motion character. Offer options with trade-offs and let the owner decide.

## Rules

1. **The project's design language wins.** Read `.agents/skills/<project>-design/SKILL.md`, existing tokens, and live screens first. Never overwrite an established product look unless the owner asks for a redesign.
2. **The owner picks the direction.** When direction is open, show 2 or 3 genuinely different options (surface polarity, density, structure, type voice), not three accent colours on one template.
3. **Avoid the generic AI look concretely, without creating a new default style:**
   - Reserve one accent colour for the primary action or active state. Let neutrals carry the rest.
   - Build hierarchy with size, weight, and spacing before colour. Run a squint check: blurred, one focal point must lead.
   - Use real or domain-realistic content from the start. Never pad screens with fake metrics or filler copy.
   - Do not wrap every group in a bordered or shadowed card. Use alignment and space unless containment separates distinct items.
   - Skip decorative gradients, glowing blobs, and meaningless stock visuals.
   - Apply these limits inside whatever direction the owner chose.
4. **Use tokens, not raw values.** Once tokens exist, use semantic tokens in components. Never hardcode hex colours or magic pixel values.
5. **No trend or fixed font/palette lists.** Pick palettes and fonts by role, contrast, legibility, and license.

## Workflow

1. **Look at the project.** Inspect existing tokens, stylesheets, primitives, and target platforms. Open the live screen in a browser before editing.
2. **Settle the direction.** Keep the existing language, refine it, or propose 2 to 3 options from [references/direction.md](references/direction.md) and wait for the owner's choice.
3. **Set tokens.** Define or map semantic colours, type scale, spacing, surfaces, and states with [references/system.md](references/system.md). On an existing messy app, retrofit one primitive at a time.
4. **Build.** Implement screens with real content and every required state (default, hover, focus, active, disabled, loading, empty, error) using [references/states-and-motion.md](references/states-and-motion.md).
5. **Check in the browser.** Run [references/checks.md](references/checks.md) across desktop and phone viewports, keyboard navigation, contrast, and reduced motion.
6. **Record in the project design skill.** Save final tokens, chosen direction, component rules, and overrides in `.agents/skills/<project>-design/SKILL.md`.

## When to open each reference

| Need | Open |
|---|---|
| Pick a visual direction, compare 2-3 options, avoid style traps | [references/direction.md](references/direction.md) |
| Set up or retrofit tokens, colour roles, dark mode, type, spacing, components | [references/system.md](references/system.md) |
| Run measurable web and mobile accessibility, layout, and performance checks | [references/checks.md](references/checks.md) |
| Design loading, empty, error, offline, upload feedback, motion, and scroll limits | [references/states-and-motion.md](references/states-and-motion.md) |

## Division of work with other skills

- **`signature-ui`** (when installed): owns seven concrete patterns with working CSS/JS (tactile press feedback, lit column chart, toggle panel and ranked list, flowing image strip, image archive, lit background, progressive blur over images). Link and adapt them instead of repeating them here.
- **`appshot`** (when installed): owns store screenshots, README visuals, social posts, and ad creatives built from real captures.
- **Outside design skills:** at most one that sets an aesthetic direction, or none when the project has its own language. Write overrides in the project design skill; never edit an installed skill.
