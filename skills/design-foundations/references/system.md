# Design system: tokens, visual rules, and retrofit

This file separates **CHECKS** (standards and measurable rules) from **CHOICES** (flexible defaults you adapt to the project).

## 1. Tokens and ownership

- **Two tiers (CHOICE):** store raw scales as primitives (`gray-900`, `space-4`) and map UI roles to semantic tokens (`bg`, `surface`, `surface-raised`, `text`, `text-muted`, `border`, `accent`, `on-accent`, `danger`, `on-danger`).
- **Paired `on-*` tokens (CHOICE):** give every filled surface an `on-*` foreground token, so its text contrast (CHECK, in [checks.md](checks.md)) is verified once.
- **Token-only components (CHOICE):** once tokens exist, reference semantic tokens in components instead of raw hex colours or magic pixel values.
- **Tailwind format:** Tailwind v3 needs bare HSL/RGB channels (`221 83% 53%`) for opacity utilities (`bg-accent/50`); Tailwind v4 stores full `oklch(...)` values.
- **Wrap primitives (CHOICE):** keep base primitives (`components/ui/`) thin and style-only. Put behaviour (loading, confirm dialog, copy state) in wrappers (`LoadingButton`, `ConfirmButton`). Extract a named variant after 3+ repeated utility bundles.

## 2. Colour roles (choosing without preset palettes)

- **Ground first (CHOICE):** pick the resting background first, then step 1 or 2 neutral surfaces from it for cards, nav, and overlays.
- **Perceptual steps (CHOICE):** derive tonal ramps in OKLCH for even visual steps, and clamp chroma inside the target sRGB gamut.
- **60/30/10 perceived weight (CHOICE):** aim for roughly 60% quiet ground, 30% structure (cards, nav, lists), and 10% accent reserved for one primary action or active state. Media lives in the 30% layer; do not stack accent badges beside colourful images. Works in monochrome too, using contrast as the 10%.
- **Separate status from brand (CHOICE):** keep success, warning, danger, and info distinct from brand accent. Pair colour with text or icons (CHECK, WCAG 2.2 SC 1.4.1 A) and keep one action order across dialogs.

## 3. Light and dark mode

- **No RGB inversion (CHOICE):** inverting light colours breaks hues and contrast. Author dark tokens explicitly and audit dark contrast on its own.
- **Surface lightness elevation (CHOICE):** shadows vanish on dark grounds; step surface lightness upward as layers rise (`bg` darkest, cards lighter, popovers lightest).
- **Tune accents and metadata (CHOICE):** lighten and desaturate bright accents on dark; brighten muted labels, borders, and chart axes so they pass contrast.
- **Ground blackness (CHOICE):** slightly chromatic off-black (`#0f0f0f` to `#1a1a1a`) lowers glare; reserve `#000000` for deliberate OLED themes.

## 4. Typography (choosing without font lists)

- **Family count (CHOICE):** one family fits most apps; use at most two (UI/body plus optional display). Use the system font stack on dense internal tools when zero load latency beats brand voice.
- **Role contrast (CHOICE):** pair distinct roles (display heading over neutral body, or weight contrast in one family) instead of two near-identical sans faces. Skip embossed, textured, or heavy-shadow text effects.
- **Licences:** verify commercial web or app rights before shipping non-open-source fonts.
- **Scale and measure (CHOICE):** derive sizes from one modular ratio (1.2 or 1.25) snapped to the grid. Use tight heading line-height (1.1 to 1.3), open body line-height (1.5 to 1.7), and 50 to 75 characters per line (`max-width: 66ch`). Never shrink text below legibility floors to fit a box.

## 5. Spacing, layout, and states

- **Base grid (CHOICE):** 8 px with 4 px micro steps suits most screens. Common frames: 12-column desktop capped at 1200 to 1440 px; 4-column mobile with 16 px margins. Keep primary desktop nav visible when space fits.
- **Sizing contract (CHOICE):** lock predictable controls (buttons, inputs) to grid heights; size tables by content plus strict padding.
- **Table vs card (CHOICE):** use tables or dense lists for homogeneous sortable rows; use cards for distinct concepts with one primary action.
- **States (CHOICE, visible focus is a CHECK):** every interactive control defines default, hover (pointer only), focus-visible, active, disabled, loading, empty, and error where applicable.

## 6. New project vs retrofit

- **New project:** settle foundations (colour, type, space, radius, elevation) -> tokenize -> build core 4 (button, input, card, nav) with states -> write `.agents/skills/<project>-design/SKILL.md`.
- **Retrofit:** avoid big-bang rewrites that stall in limbo. Audit live CSS, convert one high-use primitive (button or input) end-to-end, track before/after duplication, set a firm cutoff date, and migrate component by component.
