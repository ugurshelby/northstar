# 6. Lit background

The page is not one flat colour. Three soft lights, too weak to point at, and darker edges. Cards then sit in a room instead of on a sheet.

## Recipe

| Layer | Place | Size | Strength (dark theme) | Drift |
|---|---|---|---|---|
| 1 accent | top left, just outside | 940 x 580 px | 24% | 28 s |
| 2 neighbour hue | bottom right | 860 x 540 px | 16% | 34 s |
| 3 cool | top right | 620 x 420 px | 7% | 46 s |
| 4 vignette | edges | 118% x 88% ellipse | black up to 55% | none |

- Two lights alone read as one diagonal gradient. The weak third one breaks that.
- Drift is 2 to 3% of the size, with different durations, so no rhythm is visible. If someone notices movement, it is too much.
- The base is never pure black or grey: a little of the brand hue (chroma 0.010 to 0.020 in OKLCH).

## The other half: surface steps

The quality comes from light **and** from cards that really separate from the page. Use even steps in lightness; the border only sharpens the edge.

| Step | Use | Dark, OKLCH lightness |
|---|---|---|
| 0 | page | 14.5% |
| 1 | row, chip, input | 20.5% |
| 2 | card | 25.5% |
| 3 | popover, dialog, one featured card | 30.5% |

Chroma rises a little with each step. A card has a very faint gradient at 155 degrees (3.5% white to nothing at 52%), a brighter top border and a shadow below.

Code: `.sig-lit` (place the element once, first in the page shell) and `.sig-card` in the CSS.

## Adapt

- Take the hues from the brand: accent, its neighbour, and a cooler version of it.
- Light theme: strengths of 10, 8 and 5%, and the vignette at 4 to 6% of a dark brand tint. Steps go the other way: tinted page, white card.
- Reading pages and data-heavy tools: layers 1 and 4 only, no drift.
- Full-screen scenes with their own image or film: turn it off.
- Long pages: attached to the page, light 2 waits at the very end. Use `data-fixed` when the page is longer than about three screens.

## Watch

- Draw soft light with `radial-gradient`, not with `filter: blur()` on a full-size layer. It looks the same and costs far less.
- Drifting layers extend past the page edge (`inset: -6%`), or a seam shows at the border.
- `pointer-events: none`, `aria-hidden`, content above with its own stacking context (`isolation: isolate`).
- Check for visible bands on a large dark monitor. If there are any, weaken the light or add very faint noise.
- Contrast is measured against the brightest place under the text.
