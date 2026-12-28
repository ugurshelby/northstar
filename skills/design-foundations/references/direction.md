# Choosing a visual direction

Every direction below is a **CHOICE** (taste and product fit). Every direction must still pass all **CHECKS** in [checks.md](checks.md).

## Proposing options to the owner

Show 2 or 3 distinct options separated along four axes:
- **Polarity:** light ground, dark-first, or paired light/dark.
- **Density:** airy narrative spacing vs compact operational grid.
- **Structure:** exposed grid lines, borderless alignment, or modular tiles.
- **Voice:** neutral utilitarian vs expressive display type and bold contrast.

Never offer the same layout with three accent swaps. Run a squint check on each draft: one primary focus must lead.

## Style options (CHOICES)

### 1. Swiss (typographic grid)
- **Fits:** dense dashboards, developer tools, finance, technical docs, internal operations.
- **Fails:** playful consumer apps, emotional storytelling, brands needing warmth over precision.
- **Defining decisions:** strict 12-to-16 column grid snapped to one spacing unit; neutral sans type driving hierarchy by size and weight before colour; monochrome surfaces plus one rare accent and honest charts (zero baselines, rounded figures where decimals add noise).
- **Accessibility trap:** cramming too many columns into narrow viewports or flattening desktop grids into an ungrouped mobile wall. Reflow cleanly with landmarks.

### 2. Bento grid
- **Fits:** SaaS overviews, multi-metric dashboards, feature showcases mixing visuals and numbers.
- **Fails:** homogeneous sortable tables, long-form reading, screens where every tile has equal weight.
- **Defining decisions:** CSS Grid with uneven spans where tile size maps to priority (at most two hero tiles per section); one gutter per breakpoint; summary signal in the tile with detail on click.
- **Accessibility trap:** visual grid reordering breaking Tab order (DOM order must match reading order), async tiles causing CLS > 0.1 (reserve heights/skeletons), and unlabeled KPI numbers.

### 3. Editorial
- **Fits:** launches, portfolios, data journalism, guides, brand stories where reading sequence matters.
- **Fails:** high-speed admin panels, CRUD forms, settings, frequent utility workflows.
- **Defining decisions:** deliberate narrative flow led by headline, pull quote, caption, and imagery; generous negative space and asymmetric framing; hierarchy by size and lightness value before hue.
- **Accessibility trap:** weak text contrast over photos, display type shrunk for body copy, or fixed frames breaking under longer translations and RTL scripts.

### 4. Dark-first
- **Fits:** developer and creative tools, media players, monitoring dashboards, low-light apps.
- **Fails:** outdoor-first utilities, print-like reading apps, or quick RGB inversions of light UI.
- **Defining decisions:** dark ground chosen first (often a slightly chromatic off-black unless OLED pure black is intentional); elevation shown by lighter surface steps instead of drop shadows; accents lightened and desaturated.
- **Accessibility trap:** muted labels, borders, and chart axes falling below contrast limits, or inheriting weak pairs from a light theme without an independent dark audit.

### 5. Neo-brutalist (and raw utilitarian)
- **Fits:** creator tools, consumer brands, studios, standout marketing pages, developer tools (the quieter mono-and-border variant).
- **Fails:** banking, healthcare, and public services where unfamiliarity causes anxiety.
- **Defining decisions:** hard 2 to 3 px borders and square (or tiny) corners; flat categorical fills with zero gradients and either no shadows (raw utilitarian) or zero-blur offset shadows (neo-brutalist); loud headings paired with calm, aligned inputs and body text.
- **Accessibility trap:** thick borders swallowing `:focus-visible` outlines (always add `outline-offset`), heavy borders exaggerating visual button size past the real hit area, and loud fill pairs failing 4.5:1 contrast.

### 6. Translucent glass (overlays only)
- **Fits:** floating nav bars, context menus, pinned controls, and modals over rich colourful or photographic backdrops.
- **Fails:** long text, dense tables, flat neutral grounds, or more than two stacked blurred layers.
- **Defining decisions:** 10 to 30% alpha fill with backdrop blur, one light direction with a 1 px rim highlight, and a stronger tint directly under text.
- **Accessibility trap:** unreadable text over bright backdrops, missing solid fallbacks for `prefers-reduced-transparency: reduce` and `prefers-contrast: more`, and mobile GPU jank from animating `backdrop-filter`.

## Avoid as full product systems

- **Anti-design ("Internet Fou"):** hides navigation, masks cursors, or breaks reading order. Art only, not product UI.
- **Neumorphism (soft extruded UI):** same-colour shadows on mid-tones fail WCAG 2.2 SC 1.4.11 non-text contrast and blur on/off states. If requested for hardware-style controls, add explicit borders, accent fills, and non-depth state cues.
