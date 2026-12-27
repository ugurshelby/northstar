# 1. Tactile press

A control answers the moment it is pressed, and settles back slower than it went down. That difference is the feel.

## Recipe

| Phase | What happens | Time |
|---|---|---|
| Hover (mouse only) | rises 1 px, slightly lighter, soft accent shadow below | 150 to 250 ms |
| Press | back to 0 and shrinks, shadow gone, top edge dims | 80 to 100 ms |
| Release | returns on `--sig-ease` | 250 ms |

The solid button also has a 1 px light line inside its top edge (`inset 0 1px 0`). It gives the surface a direction without a gradient.

**The larger the surface, the smaller the shrink.** The same percentage moves a wide card far more pixels than a chip.

| Element | Scale on press |
|---|---|
| Icon button, chip, toggle segment | 0.96 |
| Button | 0.97 to 0.98 |
| Card | 0.99 |
| List row | 0.99 to 0.994 |
| Wider than 500 px | 0.995 |

Code: `.sig-btn` and `.sig-press` in `templates/signature-ui.css`. For other elements add `.sig-press` and set `--sig-press`.

## Adapt

- Keep the project's button shape, height and colours. Add the timing, the press and the top edge.
- One solid button per view. The others are outlined or text only, with the same press.
- Flat or brutalist language: drop the rim and the shadow, keep the press.
- Light theme: a white rim is invisible on a pale fill. Use it on the accent button only.

## Watch

- Put hover effects inside `@media (hover: hover) and (pointer: fine)`. Otherwise they stick after a tap.
- Remove the browser's grey tap flash (`-webkit-tap-highlight-color: transparent`), or two effects overlap.
- Disabled and loading buttons do not move. While loading, keep the width and set `aria-busy`.
- Small controls keep a 44 px touch area through a pseudo-element.
- Reduced motion: no scale and no lift, the colour change stays.
- CSS is enough. Do not load a motion library for a press effect.
