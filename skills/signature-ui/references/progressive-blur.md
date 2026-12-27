# 7. Progressive blur

Text on an image stays readable on every image, and there is no visible box: blur and tint both grow towards the text.

## Two versions

| Version | How | Use for |
|---|---|---|
| Simple | one layer: `backdrop-filter: blur(18px)`, tint gradient, mask that fades it in | small cards, long lists |
| Stacked | four layers of 2, 5, 10 and 20 px, each masked to start lower, tint on top | one hero or a few large cards |

In the simple version the strength is fixed and only its visibility fades, so half way up a sharp and a blurred picture overlap. At card size nobody sees it; on a large hero it looks foggy, so stack it there.

## Recipe

- The layer is **about twice as high as the text block**. For a label, a title and two lines on a 300 px card that is the lower 64% (`--sig-blur-from: 36%`); for a title alone, 40 to 48%.
- Mask: transparent at the top, full at 42%.
- Tint: 0% at the top, 64% at 44%, 88% at the bottom. `saturate(1.2)` keeps the colours alive under the tint.
- Text starts below the point where the tint reaches 64%. The first small label is the line that fails first. Keep the bottom padding tight (16 px): the strongest place is at the bottom.
- Order of text: small label, title, at most two lines of description, then an action.

**Backdrop variant** for a hero panel: the same image fills the panel behind its content at 34%, under a full 48 px blur and a sideways tint of the surface colour (42, 86, 95%). The panel takes on the colour of its picture while the sharp picture stands in front.

Code: `.sig-media` with `.sig-pblur` (simple), `.sig-pblur--stack` (four `<i>` layers) and `.sig-plate` in the CSS.

## Adapt

- Light theme: tint with the page colour and use dark text, or keep the dark tint. Decide once for the whole product.
- Text at the top or side: turn the direction of mask and tint together.
- Also useful for a sticky header or bottom bar over scrolling content: same layers, 1.5 times the height of the bar, no hard line.

## Watch

- Test with the **brightest and busiest** image of the set, and with a plain white one. Measure 4.5:1 for small text. Raise the tint before the blur; blur alone adds no contrast.
- The blur sees only what is behind it inside the nearest ancestor with `opacity` below 1, `filter`, `mask` or its own `backdrop-filter`. If the blur disappears, look there first.
- The rounded parent needs `overflow: hidden`, and image and blur repeat its radius. Otherwise the sharp image shows in the bottom corners.
- Each blurred layer costs graphics time on every frame. More than about 12 on screen: use the tint without blur, or a blurred copy of the image made in advance.
- Write `-webkit-backdrop-filter` and `-webkit-mask-image` as well.
- Reduced transparency: no blur, a stronger tint.
