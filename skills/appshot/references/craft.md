# Craft: captions, layouts, style, localization, review

## 1. Captions

- **One promise per slide**, naming the user's task or outcome: "Plan the week's meals in one list", not "The ultimate kitchen experience". If a caption could sit on a competitor's slide unchanged, rewrite it.
- **Short.** About seven words for the headline; a subline only when it adds a fact the headline cannot carry. Read every headline without the app name: it should still say what the screen does.
- **Plain words.** No "seamless", "revolutionary", "next-level", "unlock", "elevate", "supercharge", "AI-powered" as filler. Numbers and concrete nouns beat adjectives ("Logs a glass in one tap", "Works offline").
- **Accent sparingly.** Mark at most one phrase per headline with `*...*`; it is where the eye lands first.
- **Each slide stands alone.** Never split one sentence across two images; a visitor may see only one.
- **Claims you can back.** Ratings, download counts, awards and press quotes only when real and current. "Free" only when the shown features are free.
- In a Northstar project, captions follow the project's voice rules (`references/05-writing-voice.md` and the project's text-language skill) and are written in the market's language by someone fluent, not machine-translated and shipped unreviewed.

## 2. Sequence and layouts

A store set reads like a short argument. A common order:

| Slide job | Question it answers | Good layout |
|---|---|---|
| `main-benefit` | What is it for? | `hero`: big promise, the screen that proves it |
| `how-it-works` | How do I use it? | `hero` or `zoom` on the key control |
| `key-detail` | What is special? | `zoom`: magnify the one element that differs from competitors |
| `variants` | Does it fit me? | `duo`: light and dark, phone and tablet, two modes |
| `reason-to-return` | Why keep it? | `hero` on progress, history, streaks, sync |
| `trust` | Can I rely on it? | `text` with a real rating or quote, or privacy facts |
| `more` | What else? | `split` or `hero` with a list in the subline |

Layouts in the script:

- `hero`: caption on top, device below and bleeding off the bottom edge. The default for portrait canvases. `"textPosition": "bottom"` flips it.
- `split`: caption on one side, device on the other. The default for landscape canvases (README, X, feature graphic); `hero` becomes `split` there automatically.
- `duo`: two frames, slightly rotated and overlapping. Use for comparisons, not decoration.
- `zoom`: the frame dimmed, a magnified crop of one region in a card with an accent outline. `"zoom": [x, y, w, h]` in fractions of the screenshot.
- `plain`: the capture in a frame (or `bare` with rounded corners and shadow), caption optional, sized to fit. README feature images and desktop apps.
- `text`: caption only. Section dividers, a trust slide, an ad's closing card.

Rules of thumb: one visual entry point per slide; the device frame earns its space (drop it with `"device": "bare"` when the UI needs the pixels); decorative shapes only when they organise the slide.

## 3. Style taxonomy

appshot.gallery files listings by these tags. Pick one value per line for a set and keep it for every slide.

- **Style:** minimalist, modern, colourful, photographic, illustrated, bold typography, dark, playful, premium.
- **Tone of voice:** friendly, informative, engaging, supportive, playful, premium, professional.
- **Colour:** two or three colours, taken from the product: one background family, one text colour, one accent.
- **Font style:** sans serif (default), serif (editorial, premium, calm), rounded (friendly, kids, health), monospace (developer tools only).

Translations into the spec: background gradient or solid in `theme.background`, `theme.text` and `theme.muted`, `theme.accent` and `theme.accentText`, `theme.font` and `theme.headlineFont` (load web fonts with `theme.fontUrl` or use fonts installed on the machine).

Study references by asking specific questions, then build your own: What is the first slide's job? What is the largest element? How much UI is shown? How does slide two add information? Borrow a hierarchy, never another app's artwork, characters, wording or brand look.

Defaults that rarely fail: dark or saturated background with white text; one accent from the app's primary colour; device large enough that the UI text is legible at thumbnail size; the same background across the set, or a gradient that continues from slide to slide.

## 4. Localization

1. List the languages the shipped app supports. Do not make store sets for languages the UI does not have.
2. Give each slide a translation brief: the job, the original caption, the idea that must survive, terms already used in the app. Let the translator rewrite rather than mirror line breaks.
3. Capture the localized UI too (`"image": "captures/{locale}/home.png"`): navigation, dates, numbers and units, demo content in that language. A translated headline above an English screen promises something the app does not do. Never retouch UI labels in an image editor.
4. Let layouts breathe: a headline may take three lines; shrink the type last.
5. Right-to-left languages (`ar`, `he`, `fa`, `ur`): the script sets `dir="rtl"` for captions and keeps frames as captured. A fluent reader reviews the whole slide; never mirror a flattened image.
6. Review twice: one language start to end, then the same slide across languages (missing capture, different product state, untranslated badge - `render` warns about the last one).

## 5. Review questions

Answer them on the contact sheet before the owner sees anything:

1. From thumbnails alone, can a stranger say what the app does and for whom?
2. Does every slide answer a different question?
3. Is the UI in each frame legible and believable (real content, no empty states, no debug banners, no personal data)?
4. Is any caption longer than it needs to be, generic, or a claim the product cannot back?
5. Do colours and fonts match the product, and is there only one style across the set?
6. Did `check` pass for every target folder?

For A/B tests, change one variable (first headline, background colour, UI-only versus captioned) and keep the rest fixed. Store tools for this: App Store product page optimization, Google Play store listing experiments.
