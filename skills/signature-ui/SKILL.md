---
name: signature-ui
description: Seven owner-approved interface patterns with working CSS and JS, adapted to each project's own design language - tactile buttons that answer the press, an hourly column chart whose columns light up, a layered panel with sliding toggles and a ranked list, an endlessly flowing image strip, an archive of look-alike cards told apart by faint cover images and grouped by meaning, a page background lit by soft gradients, and progressive blur for text on images. Use when building or polishing a dashboard, statistics, list, archive, gallery, profile or hero screen, or when the owner asks for a premium feel, press feedback, a nicer bar chart, a segmented toggle, a marquee, image cards, a gradient background or progressive blur. In Turkish too - "buton hissi", "sütun grafiği", "toggle", "akan şerit", "görselli kart listesi", "arşiv sayfası", "gradient arka plan", "progressive blur", "imza tasarım öğelerimi kullan".
---

# signature-ui

A small set of interface patterns the owner likes and wants again. Each one was built and refined in a real product. What carries over is the **behaviour and the structure**: how a button answers, where the light comes from, how a list is grouped. Colour, type, radius and density come from the project.

## Rules

1. **The project's design language wins.** Read the project design skill and its tokens first. Never carry over the colours or fonts of the demo.
2. **Pick, do not pour.** Use a pattern where its "Use when" fits. One screen rarely needs more than three. Background and press feedback work everywhere; the others need the right content.
3. **Extend what exists.** If the project has a button, chart or toggle component, change that component. Do not add a second one beside it.
4. **Real content only.** No invented numbers, names or images to make a pattern look full. Each reference says what to do with little data.
5. **Light has one direction.** It comes from above: a brighter top edge, a shadow below. No glow spreading to all sides, except on the one active or peak item.
6. **Every pattern keeps its fallbacks:** keyboard focus, touch, `prefers-reduced-motion`, `prefers-reduced-transparency`. They are part of the pattern, not an extra.

## Patterns

| # | Pattern | Use when | Read |
|---|---|---|---|
| 1 | Tactile press | anything can be clicked | `references/press-feedback.md` |
| 2 | Column chart | 7 to 31 ordered values of one measure (hours, days, months) | `references/column-chart.md` |
| 3 | Panel, toggles, ranked list | one headline number, two or three supporting ones and a top list, by period or type | `references/panel-toggle-list.md` |
| 4 | Flowing strip | 4 or more people, brands, covers or places worth showing as a mood | `references/flowing-strip.md` |
| 5 | Image archive | many cards of the same kind that are hard to tell apart | `references/image-archive.md` |
| 6 | Lit background | the page background looks flat or cards do not separate from it | `references/lit-background.md` |
| 7 | Progressive blur | text or controls sit on an image | `references/progressive-blur.md` |

## Workflow

1. **Look at the project.** Stack, tokens, light or dark theme, existing components, motion library. Open the screen in a browser before changing it.
2. **Choose.** Name the patterns that fit this screen and the ones that do not, one line each. If the owner named a pattern, use that one.
3. **Map the tokens.** Point the `--sig-*` variables at the project's own tokens (table below). When the project has a complete token set, write its names directly and drop the `--sig-*` layer.
4. **Port the code.** `templates/signature-ui.css` and `templates/signature-ui.js` are plain CSS and JavaScript without dependencies. Copy only the sections you use and write them the way the project writes components: React, Vue, Svelte, CSS modules, Tailwind. If the project already has a motion library, use its shared-layout animation for the toggle.
5. **Tune.** Go through "Adapt" in each reference. A calm business tool takes the same structure with less light and shorter movement; a music or travel product can take all of it.
6. **Check in the browser** (list below), then record the pattern and the chosen values in the project design skill, so the next screen matches.

`templates/demo.html` shows all seven patterns. Open it by double-clicking and switch the theme at the top: the same code in three design languages.

## Token map

| Variable | Meaning | Take from the project |
|---|---|---|
| `--sig-bg` | page | page background |
| `--sig-surface`, `--sig-surface-2` | card, raised card | the next two steps above the page |
| `--sig-edge` | hairline border | border colour |
| `--sig-text`, `--sig-muted` | main and secondary text | text colours; `--sig-muted` needs 4.5:1 on `--sig-surface-2` |
| `--sig-accent`, `--sig-accent-2` | main accent and its neighbour | brand colour; second brand colour, or the accent turned 20 to 40 degrees in hue |
| `--sig-accent-text` | accent used as small text | accent at 4.5:1 on the surface |
| `--sig-on-accent` | text on the accent | whichever of light or dark passes 4.5:1, on hover too |
| `--sig-rim` | light on the top edge | white; about 10% on dark, 80% or more on light |
| `--sig-shadow` | shadow colour | black at 50 to 80% on dark, a dark tint of the page hue at 12 to 20% on light |
| `--sig-hot` | top of the lit column | white on dark, a deeper accent on light |
| `--sig-veil` | tint under text on images | black, or the page colour in a light theme |
| `--sig-on-veil` | text on that tint | white, or the main text colour in a light theme |
| `--sig-font-ui`, `--sig-font-display`, `--sig-font-data` | interface, large numbers, labels and figures | the project's own; one family for all three is fine |
| `--sig-radius`, `--sig-radius-s` | card and small radius | radius scale |
| `--sig-ease` | movement curve | the project's ease-out, or `cubic-bezier(0.16, 1, 0.3, 1)` |

## Done when

- Mouse, keyboard and a phone-sized touch view all work. Focus is visible on every control.
- Text contrast is measured, including text on the brightest image in the set.
- With reduced motion nothing drifts, flows or slides, and all content is still reachable.
- The page never scrolls sideways at 360 px.
- Switching a toggle does not move the page: same scroll position, same panel height.
- Next to an untouched screen of the project it looks like the same product.
