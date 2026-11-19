# Neumorphism (soft UI)

"New skeuomorphism": elements look vacuum-formed or extruded from the background itself, not layered on top of it. It sits between texture-heavy skeuomorphism and flat design, bringing back depth and touchability without the clutter. It has serious accessibility limits (§4); use it selectively.

## 1. Visual rules

- **One light source,** usually top left, for every element.
- **Raised (extruded):** two shadows.
  - dark: positive offset (`6px 6px`), blur 12px, a darker shade of the surface at 30-40% opacity;
  - light: negative offset (`-6px -6px`), blur 12px, white at 60-80% opacity.
- **Pressed (sunken):** inner shadows, the same logic reversed, for active states, toggles and inputs.
- **Same colour:** element and background share the same base colour; the shape comes only from light at the edges.
- **Mid-tone surfaces:** it fails on pure white and pure black, where either the highlight or the shadow cannot show.
- **Large radii:** soft, rounded corners keep the vacuum-formed illusion.

```css
:root {
  --nm-surface: #e0e5ec;
  --nm-shadow-dark: rgb(163 177 198 / 0.6);
  --nm-shadow-light: rgb(255 255 255 / 0.7);
  --nm-blur: 12px;
}

.nm-raised {
  background: var(--nm-surface);
  border-radius: 16px;
  box-shadow:
    6px 6px var(--nm-blur) var(--nm-shadow-dark),
    -6px -6px var(--nm-blur) var(--nm-shadow-light);
}

.nm-pressed {
  background: var(--nm-surface);
  border-radius: 16px;
  box-shadow:
    inset 6px 6px var(--nm-blur) var(--nm-shadow-dark),
    inset -6px -6px var(--nm-blur) var(--nm-shadow-light);
}
```

## 2. Where to use it

**Good fits** (few, large, tactile controls):
- KPI cards with a gentle lift;
- toggle tracks;
- simple buttons, dials and progress bars in hardware-like or luxury interfaces (smart home, audio, wellness).

**Bad fits:**
- dense data tables: the shadows need space and waste it;
- complex forms: many nested soft shapes become noisy and confusing (a single search field with an inner shadow is fine);
- anything that needs strong contrast for safety or fast reaction.

## 3. Performance

- Several `box-shadow` layers per element cost rendering time, especially when animated.
- Keep shadow values in CSS variables so they stay consistent and change in one place.
- A monochrome palette keeps the light distribution consistent across screens and brightness levels.
- Do not animate shadows frequently; animate `transform` and `opacity` instead.

## 4. Accessibility: the real cost

The style relies on subtlety, which works against WCAG contrast.
- **Low contrast:** soft edges on mid-tones are hard to see for people with low vision; interactive elements are hard to tell from static ones.
- **Weak states:** the difference between raised (off) and pressed (on) is often too small to notice.

**Mitigations (required, not optional):**
- Text always meets 4.5:1, and control boundaries 3:1 (WCAG 2.2 AA); add a subtle border where shadows alone do not reach it.
- Give primary CTAs a clear accent colour (a vivid orange or blue).
- Anchor screens with strong typography and imagery, so the eye has focal points.
- Mark states with more than depth: an icon, a label, a colour change.
- Visible `:focus-visible` rings on every control.
- On devices that support it, haptic feedback can confirm state changes.

## 5. Anti-patterns

- **Shadows too dark or sharp:** loud and crude; the goal is a soft hint.
- **A single outer shadow:** the element floats like a material card; the extrusion illusion needs the light highlight on the opposite side.
- **Density:** packing soft controls into small, dense layouts makes them unusable.
- **Design for design's sake:** soft UI everywhere, including where people need speed and clarity.

## 6. Do and don't

| Do | Don't |
|---|---|
| One consistent light source | Use it on pure white or pure black |
| One blur value for all shadows | Use it for dense tables or complex forms |
| Large rounded corners | Ignore contrast for text and controls |
| Inner shadows for pressed and focused inputs | Use harsh edges or dark outlines |
| Extra state cues (icon, label, colour) | Use a single shadow |
