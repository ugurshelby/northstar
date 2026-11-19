# Loading states and process feedback

> What should the screen show while a page loads, a file is processed or data is awaited, and how should it behave? This is not a decorative detail: it decides whether people start to think something is wrong. Two layers: (1) the **skeleton screen** while a page or screen loads, (2) **five feedback signals** while a process (especially a file upload) runs. Both come from one root: **uncertainty breeds distrust, clarity builds trust.**

---

## Part 1: Skeleton screens

### What it does
A blank page or a single centred spinner says "the system does not know what it will show". A skeleton screen shows **the shape of the coming content** as neutral grey placeholder blocks, so before real data arrives the user already knows: a header goes here, an image there, text blocks below.

### Before and after
- **Before (skeleton):** a version that mirrors the real layout exactly, with content replaced by neutral grey blocks (header bar, button shapes, text lines, card areas). A calm grey scale independent of the page's theme; no bright or eye-catching colour, because it is not real content yet.
- **After (loaded):** the same layout fills with real data, images and text. The change is a soft fade or cross-fade, not a flash, so it reads as "coming into focus" rather than a jump.

### Key rule: keep the layout's identity
Every skeleton block mirrors the **size and position** of the element that will replace it. As many pills in the skeleton header as buttons in the real one; the hero box at the hero image's aspect ratio. Otherwise the layout shifts when content arrives (CLS, Cumulative Layout Shift), which brings back exactly the distrust the skeleton was meant to prevent.

### Where to use it
- First page load (SSR or CSR, while data is fetched)
- Route changes (page transitions, tab switches)
- Card and list components (infinite scroll, waiting on an API)
- Images and media (together with a blur-up placeholder; see `progressive-blur-card-design.md`)

### Implementation notes
- **Monospaced data:** when data blocks use a mono font, the skeleton uses mono-width blocks too; a font switch would change the block width.
- **Per-component skeletons:** in bento grids and dashboards each card carries its own skeleton (not one skeleton for the whole page), so cards that are ready show real data while a slow one is still loading.
- **Dark mode:** skeleton blocks follow the surface lightness model (around `#1E1E1E`, slightly lifted from a `#121212` ground). A bright white shimmer tires the eyes in dark mode; prefer a subtle gradient shimmer, and no shimmer under reduced motion.

---

## Part 2: Feedback while a process runs, five signals

Five behaviour rules for an interface while a file uploads (or any background process runs). Each compares a broken behaviour with a safe one.

### Signal 1, drag feedback: "nothing reacts"
**Problem:** when a file is dragged over the drop zone and nothing changes, people are unsure whether to let go, and hesitate.
**Fix, three layers of response:**
1. **Border:** the dashed border changes colour as soon as the file is over the zone (neutral grey to the accent colour).
2. **Glow:** a soft inner glow shows the zone is active.
3. **Copy:** the text changes state, from "Drop your file" to "Release to upload", and the file name and size (`hero-banner.png, 2.4 MB`) appear right away.

**Rule:** people hesitate when nothing moves. Even the smallest hover or drag state is acknowledged by the interface.

### Signal 2, honest progress: "a spinner hides the truth"
**Problem:** an indeterminate spinner ("Uploading…") gives no basis for a decision: how long will it take, should I wait?
**Fix, honest progress:**
- percentage (`77%`): concrete progress;
- time left (`4s left`): managed expectations;
- speed (`2.0 MB/s`): transparency, proof the system is working.

**Rule:** let people decide whether to wait or walk away. Uncertainty takes control away; numbers give it back. Prefer measurable progress over a spinner wherever possible; when progress truly cannot be measured (unknown server-side time), at least show an estimate or the current stage (`Analyzing… Compressing… Finalizing…`).

### Signal 3, inline retry: "it dies at ninety percent"
**Problem:** when the connection drops at 90% and the user must start over, that costs both time and trust.
**Fix, resume where it stopped:**
- The error is shown plainly (`Upload failed: connection lost`), but the file is **kept in memory**.
- One-tap retry (an inline `Retry` button, not a separate modal or page).
- While resuming, "Resuming from 90%…" makes clear it is not starting over.
- When finished, it returns to the normal `100%, upload complete` state.

**Rule:** never make people start over. An error never erases progress. Retry resumes from where it stopped, retries automatically within a few seconds where possible, and asks for a manual action only when it really cannot recover.

### Signal 4, upload preview: "a file name is not feedback"
**Problem:** text alone (`IMG_4032.jpg uploaded`) does not tell people they uploaded the **right file**, especially for images and media.
**Fix, visual proof:**
- a thumbnail of the real content;
- a file type badge (`JPG`), size (`2.4 MB`) and resolution (`4032 × 3024`);
- a status confirmation (`Uploaded just now`);
- actions: `Replace`, `Remove`, so a wrong file is fixed at once.

**Rule:** for images and media, text confirmation is not enough. **Thumbnail, type, size and proof** are the minimum.

### Signal 5, independent queue: "every file has its own lane"
**Problem:** in a multi-file upload, when one failure stops the whole queue, the successful files wait for nothing.
**Fix, independent progress lines:**
- Each file has its own progress bar and state (uploading, done, failed).
- A summary sits on top (`3 of 5, 1 failed`, then `5 of 5 done` when all finish).
- A failed file is marked in its own row with `Retry`; it **never blocks the other uploads.**

**Rule:** one failure never blocks the others. Batch operations need error isolation.

---

## The common principle: manage uncertainty

All signals serve one principle: **at every moment, answer "what state is the system in, and what can I do?"**

| Situation | Broken | Safe |
|---|---|---|
| Page loading | Blank screen or a lone spinner | Skeleton blocks mirroring the layout |
| File being dragged | Static box | Border, glow and copy change |
| Process running | Indeterminate spinner | Percentage, time left, speed |
| Error | Start over | Inline retry, resume where it stopped |
| Upload done | File name only | Thumbnail, type, size, confirmation |
| Many items | One failure stops all | Each item in its own lane |

---

## Checklist

- [ ] While a page or component waits for data, does the skeleton mirror the layout's sizes and positions?
- [ ] Is the change from skeleton to content a soft fade rather than a jump?
- [ ] Does every drag or hover interaction respond visibly at once (border, glow, copy)?
- [ ] Is numeric progress (percentage, time, speed) shown instead of a spinner wherever possible?
- [ ] After an error, does the user continue where they stopped, or start over?
- [ ] Do image and media uploads show a real preview (thumbnail)?
- [ ] In multi-item work, does one item's failure leave the others running?

---

## Typical applications

- **Long background jobs** (importing an export file, analysis, matching): signal 2 with named stages and signal 5 for many items; the user sees "analyzing, matching, finishing".
- **Photo upload with AI analysis:** signals 1, 2 and 4 together: response on drag or select, progress during analysis, a visual preview with the result.
- **Syncing several accounts or sources:** signal 5; one failed source does not affect the others.
- **Colour:** skeleton and progress components follow the 60:30:10 rule (`../colours/60-30-10-colour-rule.md`). The accent colour appears only in active or success states, errors use a separate warning colour, and the skeleton itself stays neutral in the 30% structure layer.
