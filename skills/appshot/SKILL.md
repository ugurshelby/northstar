---
name: appshot
description: Turns real screenshots of a project into presentation images, the way App Store listings present an app (appshot style) - a headline that makes one promise, the product in a device or browser frame, a sequence where each image has its own job. Covers App Store and Google Play screenshot sets, GitHub README hero and feature images, in-app onboarding and what's-new cards, social posts (X, LinkedIn, Instagram, stories, link previews) and ad creatives, with localized and dark-mode variants. Ships a dependency-free script that captures a web app at phone, tablet or desktop size, composes the slides from a JSON spec at exact platform sizes and checks the files. Use when the owner asks for app screenshots, store screenshots, ASO images, a README visual or banner, a product showcase, marketing or launch images, social or ad creatives, or "make the app look good in images", in any language (Turkish too - "ekran görüntüsü sunumu", "mağaza görselleri", "README görseli", "reklam görseli").
---

# appshot

A presentation image sells one idea with real product UI. The method comes from studying hundreds of App Store listings (appshot.gallery files them by style, tone, colour and font) and the store guidelines: write the promise first, show the screen that proves it, give each image a distinct job, review it at thumbnail size, export exactly what the platform accepts.

Reply in the owner's language. Captions are written in the language of each target market.

## Rules

1. **Real product, honest claims.** Every image shows UI the shipped product really has, captured from the running app. No mocked features, no edited labels that pretend a screen is translated, no prices or ratings the store page does not show. Concept art is labelled as such and never goes to a store.
2. **No personal data.** Capture with demo accounts and demo content. Before composing, look at every capture for names, e-mails, phone numbers, addresses, tokens, real customer records, notifications and browser bookmarks. Blur or recapture; do not ship and hope.
3. **The owner approves what goes public.** Store uploads, ads and social posts are the owner's call. This skill produces files and a review sheet; it never uploads, posts or buys placements.
4. **Kitchen and showcase.** Spec, raw captures and marketing sets stay local (`.work/appshots/` in a Northstar project). Only images the repo itself displays (README, docs) are committed, under the project's docs image folder. No agent, model or tool names in file names, alt text or captions.
5. **Look before "done".** Open the contact sheet of every set and judge it. A file of the right size can still be an unreadable slide.

## Workflow

### 1. Brief (two minutes, write it down)

- **Targets:** which of App Store, Google Play, README, in-app, social, ads; which devices and languages the product really supports. Each target maps to presets (`node scripts/appshot.mjs presets`, details in `references/formats.md`).
- **Promise:** one sentence naming the user's task and outcome ("Know how much water you drank today"). Draft three (task, outcome, distinctive workflow); drop any that could describe a competitor.
- **Direction:** pick from the taxonomy in `references/craft.md` §3: style (minimal, photographic, colourful, bold type, illustrated, dark), tone of voice (friendly, informative, playful, premium, supportive), two or three colours from the product's own palette, one font family. In a Northstar project the project design skill decides colours and fonts; captions follow the project's voice rules.

### 2. Plan the sequence

Give every slide a stable id and a job: `main-benefit`, `how-it-works`, `key-detail`, `reason-to-return`, `trust` (ratings only if real), `more` (secondary features). Write only the headlines in a row first. If two say the same thing, change the jobs before designing. The first slide carries the promise; on the stores the first one to three may be all a visitor sees. Layout choices per job: `references/craft.md` §2.

### 3. Capture real screens

Web app, local or deployed:

```bash
node scripts/appshot.mjs capture http://localhost:5173 --device iphone --out .work/appshots/captures/home.png
node scripts/appshot.mjs capture http://localhost:5173 --device iphone --dark --out .work/appshots/captures/home-dark.png
node scripts/appshot.mjs capture http://localhost:5173/stats --device desktop --out .work/appshots/captures/stats-desktop.png
```

Devices: `iphone` (1179x2556), `android` (1080x2400), `tablet`, `desktop` (2880x1800); `--full` captures the whole page height. Pages behind a login, multi-step states or native apps: see `references/capture.md` (agent-browser or the project's Playwright for signed-in flows, `xcrun simctl` and `adb` for simulators). Seed believable demo content first; an empty list proves nothing.

### 4. Compose from a spec

Copy `templates/spec.example.json` to `.work/appshots/spec.json` and fill it in. Each slide picks a layout (`hero`, `split`, `duo`, `zoom`, `plain`, `text`), a frame (`iphone`, `android`, `tablet`, `browser`, `bare`) and its captions; `*word*` in a caption takes the accent colour. Locales override captions and can point at localized captures with `{locale}` in the image path. Then:

```bash
node scripts/appshot.mjs render .work/appshots/spec.json
```

Output goes to `<out>/<locale>/<preset>/NN-<id>.png` with a `contact.png` per folder. Spec reference: `references/spec.md`. Phone frames get a status bar tinted with the screen's top colour (web captures have none); set `"statusBar": false` for native captures that already show one.

### 5. Review and fix (loop until clean)

1. Open every `contact.png`. Can someone name the app's main benefit from the thumbnails alone? Does each slide answer a different question? Is any caption longer than about seven words or wrapping badly?
2. Open the first slide of each preset at full size: soft UI text, cropped buttons, the island covering content, captions colliding with the device.
3. `node scripts/appshot.mjs check <out>` verifies preset dimensions and flags oversized files and alpha in App Store and Google Play images. Use `--preset WxH` for a custom size. The render step also warns when a locale still carries untranslated captions.
4. Fix the spec, re-render one slide with `--only <id>` or one market with `--locale <code>`, look again.

### 6. Deliver

- **README:** move the chosen PNGs to the repo's docs image folder, short lowercase names, and embed with real alt text; light and dark variants via `<picture>`. `references/readme.md`.
- **Stores, ads, social:** hand the owner the folder per target and language plus the contact sheets, with the upload notes from `references/formats.md` (order, count limits, where each size goes). Keep the spec and captures so the next release only re-captures and re-renders.
- Report: which sets were made, the contact sheet paths, what was checked, what the owner must do (upload, choose between variants, translate review by a fluent speaker).

## When not to use the script

The script covers the common layouts. A campaign that needs illustration, photography, motion or a bespoke grid is designed in the project's own tools (Figma, the app's own components rendered in a page); the brief, sequence, review and check steps above still apply, and `check` still verifies the exports. App preview videos are out of scope.

## Files

| File | Read when |
|---|---|
| `references/formats.md` | Choosing presets; store, README, social and ad size and upload rules |
| `references/craft.md` | Writing captions, layout per slide job, the style and tone taxonomy, localization, review questions |
| `references/capture.md` | Getting clean, believable, private captures from web, signed-in, iOS and Android apps |
| `references/spec.md` | Every spec field, layouts, frames, themes and locales |
| `references/readme.md` | GitHub README images: sizes, light/dark, alt text, file budget |
| `templates/spec.example.json` | Starting point for a new set |
| `scripts/appshot.mjs` | `presets`, `capture`, `render`, `check`, `contact`. Node 22+, Chrome, Chromium or Edge; no packages |
