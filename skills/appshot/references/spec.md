# Spec reference

A spec is a JSON file. Paths inside it are relative to the spec file.

Locale codes, preset names and slide IDs can contain ASCII letters, digits, `.`, `_` and `-`. A single `.` and any occurrence of `..` are invalid.

```json
{
  "out": "out",
  "presets": ["app-store-iphone-6.3", "app-store-iphone-6.9", "readme-hero"],
  "device": "iphone",
  "statusBar": true,
  "lang": "en",
  "theme": { "background": "#0f172a", "accent": "#38bdf8" },
  "slides": [
    { "id": "main-benefit", "layout": "hero", "headline": "Know how much\nyou *drank today*", "image": "captures/home.png" }
  ],
  "locales": {
    "en": {},
    "tr": { "slides": { "main-benefit": { "headline": "Bugün ne kadar\n*su içtiğini* bil", "image": "captures/tr/home.png" } } }
  }
}
```

## Top level

| Field | Default | Meaning |
|---|---|---|
| `out` | `appshots` | Output folder |
| `presets` | `["app-store-iphone-6.9"]` | Preset names, or `{ "name", "w", "h" }` objects |
| `device` | `iphone` | Default frame for slides: `iphone`, `android`, `tablet`, `browser`, `bare` |
| `statusBar` | `true` | Draw a status bar above phone captures. `false` for native captures that have one |
| `lang` | `en` | Language of the captions when there are no `locales` |
| `theme` | | See below |
| `slides` | | Ordered list; output files are numbered in this order |
| `locales` | | Per-language overrides. With locales, output goes to `<out>/<locale>/<preset>/` |
| `transparent` | `false` | Transparent background for non-store presets (README images on varying backgrounds). Never for store sets |
| `wait` | `300` | Extra milliseconds after fonts and images load |

## Slide

| Field | Meaning |
|---|---|
| `id` | Stable job name, also the file name (`01-main-benefit.png`) |
| `layout` | `hero` (default), `split`, `duo`, `zoom`, `plain`, `text`. On landscape canvases `hero` renders as `split` |
| `eyebrow` | Small uppercase line above the headline |
| `headline` | Main caption. `*text*` takes the accent colour, `\n` breaks the line |
| `sub` | Optional supporting line |
| `badge` | Optional pill under the text ("Free, no account") |
| `image` | Capture path, `http(s):` or `data:` URL. `{locale}` is replaced with the locale code |
| `images` | Two captures for `duo` |
| `device` | Frame for this slide, overrides the top level |
| `url` | Text in the browser frame's address bar |
| `zoom` | `[x, y, w, h]` fractions of the capture for the `zoom` layout |
| `deviceWidth` | Frame width in percent of the canvas width, to override the layout's default |
| `deviceSide` | `left` puts the device on the left in `split` |
| `textPosition` | `bottom` puts the caption under the device in `hero` |
| `align` | `left`, `center` for hero captions |
| `headlineSize` | Headline size in percent of the shorter canvas side (default 8.6 portrait, 7.2 landscape) |
| `statusBar` | Per-slide override |
| `theme` | Per-slide theme overrides |

## Theme

| Field | Default |
|---|---|
| `background` | `#0f172a`; any CSS background (gradients, `url(...)`). Relative URLs resolve from the spec directory |
| `text`, `muted` | white, white at 74 % |
| `accent`, `accentText` | `#38bdf8`, dark text for the badge |
| `font`, `headlineFont`, `headlineWeight` | system UI stack, same, 800 |
| `fontUrl` | Stylesheet URL for web fonts (Google Fonts or a local CSS file). Relative URLs resolve from the spec directory |
| `headlineSize` | See slide |
| `bezel`, `chrome`, `dots`, `urlBackground` | Device and browser frame colours |
| `css` | Extra CSS appended last, for one-off adjustments |

## Locales

`locales.<code>` can hold `slides.<id>` overrides (any slide field), a `theme` override and `"dir": "rtl"`. Arabic, Hebrew, Persian and Urdu codes get right-to-left captions automatically; frames always stay as captured. A locale that keeps the base text of a caption gets a warning.

## Commands

```bash
node scripts/appshot.mjs render spec.json                     # everything
node scripts/appshot.mjs render spec.json --only main-benefit # one slide
node scripts/appshot.mjs render spec.json --locale tr --preset app-store-iphone-6.3
node scripts/appshot.mjs render spec.json --keep-html         # keep the generated pages to debug a layout
node scripts/appshot.mjs check out                            # sizes, alpha, file size
node scripts/appshot.mjs check out/custom --preset 1270x760    # exact custom dimensions
node scripts/appshot.mjs contact out/tr/app-store-iphone-6.3  # rebuild a contact sheet
```

`--only` preserves the selected slide's position in the spec. The contact sheet includes existing outputs for the current slide list, in spec order.
