# Dark mode first

The interface is designed on a dark background from the start, and dark is the baseline for every colour, contrast and meaning decision. It is not a dark "skin" put over light-mode assets. Benefits: less eye strain in low light, a calmer feel for dense data, and lower power use on OLED screens.

Why a skin fails: colours tuned for a light background lose contrast, meaning and balance on a dark one. A dark-first system protects three things:
- **Legibility:** every element stays clearly distinguishable from the background.
- **Meaning:** colours keep their associations across modes (green for growth, red for loss or danger).
- **Harmony:** neighbouring colours keep their relative differences, so the hierarchy stays the same.

## 1. Background first

- Pick the dark background first; every foreground colour is tuned against it.
- Prefer a deep, slightly chromatic neutral (`#0f0f0f`-`#1a1a1a`, or `#121212`) to pure black. Pure black makes light text halate (glow and smear). Exception: true-black OLED themes, as a deliberate choice.

## 2. Colour in a perceptual space

- Work in **OKLCH or LCH**, not RGB or HSL: lightness there matches what the eye sees.
- **Lightness is the main control** for separating surfaces from the background.
- **Elevation through lightness, not shadow.** Shadows vanish on dark grounds. Raise a surface by making it lighter: `#121212` background, `#1E1E1E` cards, `#383838` modals and CTAs (the surface lightness model in `../premium-design-philosophy.md`).
- **Accents:** raise lightness and lower saturation compared with light mode; saturated light-mode accents "vibrate" on dark.
- **Gamut check:** after adjusting in OKLCH, confirm every colour is displayable in sRGB (or the target gamut); clamp chroma until it is. Tools and CSS `oklch()` with fallbacks make this routine.

## 3. Type

- Body text is off-white, not pure white on pure black.
- Light text on dark looks heavier and bleeds slightly: consider one step lighter weight, or a touch more letter spacing, than in light mode.
- **Meta elements** (axes, labels, legends, helper text) need *more* lightness in dark mode than they had in light mode, or they become ghosts.

## 4. Charts and data colours

- **Categories** (a few distinct colours): keep each category's hue and meaning; adjust lightness so all are clear on dark.
- **Continuous scales** (heatmaps, gradients): keep the steps between neighbouring colours even, so there is no banding and the outlier still stands out.
- Readability always comes first: contrast against the background is non-negotiable; meaning and smoothness are tuned on top.
- Build chart palettes from tokens per mode; never compute them by inverting light-mode colours.

## 5. Accessibility (WCAG 2.2 AA)

- Text: 4.5:1 against its surface (3:1 for large text).
- Graphics and UI parts (chart marks, icons, borders that matter): 3:1 against the background.
- **The inherited-flaw trap:** a light-mode design that already had weak contrast keeps its flaws when converted faithfully. Audit the dark result on its own; do not assume the conversion fixed anything.

## 6. Anti-patterns

- **Inversion:** inverting RGB turns danger red into a calm cyan and destroys meaning.
- **Darkened background only:** dark background, unchanged foreground: illegible text and invisible data.
- **Unadjusted saturation:** light-mode accents left as they are cause vibration and eye strain.
- **Shadows for depth:** invisible on dark; use lightness.

## 7. Do and don't

| Do | Don't |
|---|---|
| Choose the background first and tune against it | Invert colours |
| Work in OKLCH or LCH | Darken only the background |
| Elevate with lighter surfaces | Rely on drop shadows |
| Make axes, labels and legends brighter than in light mode | Leave meta elements dim |
| Keep semantic hues; adjust lightness | Ship colours outside the display gamut |
| Audit contrast in dark on its own | Copy the light mode's contrast flaws |
