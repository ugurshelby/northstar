# README images

A README image answers "what does this look like?" before the reader scrolls. One hero image and, at most, one image per major feature section; a wall of screenshots reads as padding.

## Choose

- **Hero** (`readme-hero`, `split` layout): one-line promise plus the main screen. For a library or CLI, show the output or the terminal, not a phone.
- **Feature images** (`readme-feature`, `plain` layout, often without a caption because the section heading already says it).
- **Banner** (`readme-banner`): name and one line, only when the project has a visual identity worth showing.
- **Social preview** (`og-image`): upload in the repository settings so shared links show the product.

## Light and dark

GitHub shows the README on light and dark themes. Either use an opaque background that works on both (most presentation images do), or render two variants and switch:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png">
  <img src="docs/images/hero-light.png" alt="Water tracker on a phone, showing 1.6 of 2.5 litres drunk today" width="830">
</picture>
```

Render the light and dark variants from the same spec with a slide-level `theme` and the light or dark captures.

## Rules

- Commit only final images, under the project's docs image folder, with short lowercase names (`hero.png`, `stats.png`). Raw captures, the spec and alternatives stay in `.work/appshots/`.
- Alt text describes what the image shows, in the README's language. Not "screenshot", not "image".
- About 1.5 MB per image at most; `check` warns above that. Animated GIFs grow quickly: prefer a short MP4 or WebM uploaded through the GitHub editor, or a still image.
- Images must not contain anything the repo itself may not: personal data, internal URLs, keys, agent or tool names.
- When the UI changes, the README image is a doc: update it in the same change that makes it false (re-capture, `render --only`, replace the file).
