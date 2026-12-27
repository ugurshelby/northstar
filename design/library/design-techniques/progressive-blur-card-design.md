# Progressive blur card

> A progressive blur plus gradient fill that guarantees contrast when text or UI sits on top of an image (photo, hero image). Works for cards, profiles, listings, product images: any "text over content" layout.

---

## What it does

Text placed straight on a photo is as readable as the photo allows. This technique puts a **blur that grows towards the bottom, plus a darkening or lightening gradient** on the lower part of the image, so the text always has high contrast. The result looks both glassy and editorial.

---

## Steps

### 1. Base frame
- Create the frame that forms the card body.
- Corner radius and the image live inside this frame.
- The image fills the frame (cover).

### 2. Blur layer
- Add a separate layer over the **lower half** of the image.
- Give it a **background blur**:
  - mode: **progressive** (not uniform);
  - start: `0`;
  - end: `80` (upper bound for a strong blur; try 60-100).
- Give the same layer a **gradient fill** (linear, top to bottom):
  - stop 1 (top, 0%): `FFFFFF` (light theme) or `000000` (dark theme), opacity 0%;
  - stop 2 (bottom, 70%): same colour, opacity 100%.
- Align where the blur starts with where the gradient turns from transparent to opaque, so darkening grows with the blur and no hard edge appears.

### 3. Content
- Place text, icons and buttons inside the blurred area.
- **Keep the bottom padding tight**, so the text stays in the zone with the strongest blur and contrast.
- Typical hierarchy (profile card example):
  - name and verified badge (bold, highest contrast);
  - short description (two lines, secondary contrast);
  - metrics row (rating, earnings, price);
  - CTA button (solid, at the bottom, highest click priority).

### 4. Fine-tune
- Adjust gradient opacity, blur start and end, and colour stops to the image's own tones.
- Dark, low-contrast photos may need less opacity; bright, detailed photos need a higher blur end.
- The goal is a natural light-to-shadow transition, not an artificial box.

### 5. Dark mode
- The technique works the same in dark mode.
- The only change: the blur layer's **fill colour is `000000`** instead of `FFFFFF`.
- This gives a deep, glassy feel in the dark theme; the other parameters stay.

---

## Quick reference

| Parameter | Light mode | Dark mode |
|---|---|---|
| Blur type | Progressive | Progressive |
| Blur start | 0 | 0 |
| Blur end | 80 | 80 |
| Gradient direction | Linear, top to bottom | Linear, top to bottom |
| Fill colour | `#FFFFFF` | `#000000` |
| Stop 1 | 0% position, 0% opacity | 0% position, 0% opacity |
| Stop 2 | 70% position, 100% opacity | 70% position, 15% opacity (subtler) |
| Bottom padding | Tight | Tight |

> Dark images already have enough natural contrast, so a low stop 2 opacity (around 15%) lets the gradient act as a thin layer. Tune it by checking contrast on your own images.

---

## Where to use
- Profile and user cards (name, rating, CTA)
- Listing cards (location, price, booking button)
- Product and portfolio cards
- Headings and captions over a hero image
- Any "image with UI on top" composition

## Implementation notes
- In Figma: background blur in progressive mode (built in); gradient fill as a linear gradient with the stops set in the colour panel.
- Tested web code, contrast values and pitfalls: `skills/signature-ui/references/progressive-blur.md`.
- On the web: `backdrop-filter: blur()` combined with `mask-image: linear-gradient()`, or stacked blur layers with increasing strength. Check text contrast (WCAG AA) on the lightest image in the set, and keep the blur layer off the main thread's critical path on long lists.
