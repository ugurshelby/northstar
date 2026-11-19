# Glassmorphism

A material style of frosted glass surfaces. It keeps the context behind a panel visible while giving the panel a clear focus. Three parts make it:
- **background blur:** what is behind is blurred, which creates depth;
- **transparency:** a semi-opaque fill lets colour bleed through;
- **rim highlight:** a subtle 1px edge that catches the light and marks the boundary.

Since 2025, operating systems have moved towards dynamic glass materials that refract the content behind them and react to motion and light. Web implementations approximate this with blur, fills and highlights; the rules below hold for both.

## 1. Material tokens

- **Blur radius:** 10-30px for standard components. Very busy backdrops (video, detailed photos) may need more, up to about 100px, to calm the noise.
- **Fill alpha:** 10-30%. Below 10% the material disappears; above 30% it reads as a solid surface.
- **Elevation:** a soft, low-intensity shadow (2-4dp) shows the panel floats above the background.
- **One light source:** every panel on a screen takes its highlights and shadows from the same direction. The rim highlight sits on the edges facing the light.
- **A cooperative background:** glass needs colour and texture behind it (gradients, imagery). On a flat neutral background there is nothing to bleed through and the UI looks dead.

## 2. Where to use it

Glass is a focus tool, not a finish for everything.

**Use for:**
- navigation and system overlays (sidebars, top bars);
- high-priority cards and context menus;
- modals that should keep the underlying context in view;
- pinned widgets (live charts, playback controls).

**Avoid for:**
- long text: transparency tires the reader;
- dense data grids and tables: structure needs solid ground;
- full-page backgrounds without solid content anchors.

A typical strong use: a glass navigation bar or CTA chip over stylized imagery. The eye instantly separates the interactive layer from the decorative one ("depth through transparency").

## 3. Readability and accessibility (WCAG 2.2 AA)

Translucent surfaces fall easily into a contrast trap.
- **Text gets a contrast layer:** a 20-30% solid tint directly beneath text; a subtle 1px text shadow can steady primary labels.
- **Ratios:** normal text 4.5:1, large text 3:1, checked against the *lightest and busiest* part of the backdrop it can sit on.
- **Stability over looks:** where the backdrop gets busier, increase blur or tint opacity.
- **Respect OS settings:** under "reduce transparency" (`prefers-reduced-transparency`) and "increase contrast" (`prefers-contrast: more`), swap glass for solid, high-contrast fills.

## 4. Implementation

Real-time blur is GPU-heavy; it can cause jank and drain batteries.

### Web

```css
.glass-panel {
  background: rgb(255 255 255 / 0.95); /* solid fallback */
}

@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  .glass-panel {
    background: rgb(255 255 255 / 0.15);
    -webkit-backdrop-filter: blur(20px);
    backdrop-filter: blur(20px);
  }
}

@media (prefers-reduced-transparency: reduce) {
  .glass-panel {
    background: rgb(255 255 255 / 0.95);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
```

### Mobile and low-end devices

- Blurs above about 20px are expensive on mobile GPUs.
- On weak devices, replace live blur with a static, pre-blurred background image; the look stays, scrolling stays smooth.
- Promote only the glass layers that need it to their own compositor layer (`will-change: transform` or `transform: translateZ(0)`), and only where profiling shows a gain; every extra layer costs memory.
- Never animate `backdrop-filter` values on mobile.

## 5. Anti-patterns

- **Fog:** more than two stacked blurred layers turns depth into mud.
- **Invisible buttons:** a glass button on a glass panel with too little contrast (the classic neumorphism failure).
- **Mixed light directions** across panels on one screen.
- **Animated blur** on mobile.

## 6. Do and don't

| Do | Don't |
|---|---|
| 1px rim highlights to define edges | Glass on an empty, flat background |
| More blur (15px+) over busy backdrops | Animate heavy blur on mobile |
| A 20-30% tint beneath text | Long body text on translucent surfaces |
| Solid fallbacks for unsupported browsers and reduced transparency | More than two stacked glass layers |
| High contrast for primary actions | Low-contrast glass buttons |
