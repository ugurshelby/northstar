# Neo-brutalism

Thick outlines, hard offset shadows, flat high-contrast colour and deliberate asymmetry. Where generated, polished, average-of-everything interfaces are everywhere, it reads as made by a person. It is anti-design energy made commercially usable: a token-driven system, not an accident. For the lineage and the line between brutalism and anti-design, see `brutalist.md`.

| | Architectural brutalism (1950s-70s) | Web brutalism (2014-2020) | Neo-brutalism (2021-) |
|---|---|---|---|
| Domain | Buildings | Raw websites, a reaction against templates | Product and marketing UI |
| Look | Heavy forms, exposed concrete | Extreme simplicity or deliberate rule-breaking | Thick outlines, hard shadows, flat bold colour |
| Usability | Utilitarian | Often anti-UX | Conventional navigation, loud visuals |
| Intent | Material truth | Ideological pushback | Commercial differentiation |

## 1. Visual grammar

- **Borders:** 2-3px solid black on every interactive element and container.
- **Shadows:** hard offset, zero blur, in three sizes:
  - small, 3px: badges, chips, small controls;
  - medium, 5px: cards and buttons (default);
  - large, 8px: hero elements and active overlays.
- **Corners:** square (`border-radius: 0`), or one small radius used everywhere.
- **Colour is categorical:** flat fills that carve the surface into distinct objects, never atmospheric gradients. Colour separates modules; it does not decorate them.
- **Typical palette:** off-white `#FFFDF5` and black `#000000` as the base, with two or three saturated accents (yellow `#FFD23F`, coral `#FF6B6B`, sky blue `#74B9FF`).
- **Type, shout and whisper:** a heavy display face with tight tracking for headlines (for example Syne 800, Archivo Black), a calm, neutral face for body text (for example Inter 400). People scan; the quiet body keeps the loud gestures readable.

## 2. Components

Neo-brutalism is a theme layer over conventional interaction patterns, never permission to drop a sound information architecture.

```css
.nb-button {
  border: 3px solid #000;
  border-radius: 0;
  background: #FFD23F;
  box-shadow: 5px 5px 0 0 #000;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

/* lift on hover */
.nb-button:hover {
  transform: translate(-2px, -2px);
  box-shadow: 7px 7px 0 0 #000;
}

/* press: move into the shadow, cancelling the depth */
.nb-button:active {
  transform: translate(5px, 5px);
  box-shadow: none;
}

.nb-button:focus-visible {
  outline: 3px solid #000;
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .nb-button { transition: none; }
}
```

- **Lift and press:** the element moves together with its shadow, which gives a physical click and a clear state change without relying on subtle colour shifts.
- **Visible structure in content:** hard 2px dividers between metadata and body; a slightly asymmetric padding (12px on one side, 16px on the others) gives "broken but not random" energy.

## 3. Where it fits

- **Fits:** creator platforms, SaaS and product landing pages, consumer brands aimed at younger audiences: places where standing out is the goal.
- **Avoid or tone down:** banking, healthcare, public services. They need calm, anxiety-reducing design; neo-brutalist loudness can read as unserious.

## 4. Why it works, and its limit

- **Isolation effect (Von Restorff):** what stands out is remembered. A visible deviation from the clean norm makes people register the page actively instead of scanning past it, in the first seconds that decide whether they stay.
- **Macro loud, micro calm:**
  - macro: broken grids and offset modules in heroes and card stacks for brand energy;
  - micro: inputs, labels and reading flow stay mechanically aligned. Disruption never gets in the way of scanning or understanding.

## 5. Accessibility (WCAG 2.2 AA)

Push visual boundaries, not accessibility boundaries.

| Trait | Criterion | Rule |
|---|---|---|
| Loud palettes | 1.4.3 Contrast | Every text and fill pair reaches 4.5:1 (black on `#FFD23F` passes; check every pair) |
| Borders as boundaries | 1.4.11 Non-text contrast | UI boundaries at 3:1 at least |
| Thick outlines | 2.4.7 Focus visible | `outline-offset` so the focus ring is not swallowed by the 3px border |
| Colour states | 1.4.1 Use of colour | Error and success always carry an icon or text, never only a fill change |

**Target size:** at least 44×44px of real clickable area. Heavy borders can make a button look bigger than its coded hit area; check that they match.

## 6. Anti-patterns

- **Fake hit areas:** borders that suggest a larger target than the code provides.
- **Colour-only signals:** red and green fills without icons or text.
- **Saturation overload:** every component at full saturation; fatigue sets in at once and the hierarchy collapses.
- **Everything shouting:** when every component is loud, nothing is heard.

## 7. Do and don't

| Do | Don't |
|---|---|
| One neutral base plus 2-3 saturated accents | Gradients, blurs, soft atmospheric shadows |
| Keep the harshest gestures for CTAs and heroes | Let every component compete at full saturation |
| `outline-offset: 3px` for focus | Let borders hide focus indicators |
| Lift-and-press motion | Colour alone for state or meaning |
| Strict alignment for text and inputs | Trade legibility for anti-design consistency |
