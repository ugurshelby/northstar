# States, feedback, and motion

This file separates **CHECKS** (standards and measurable thresholds) from **CHOICES** (patterns with trade-offs). For tactile press feedback, lit charts, sliding toggles, flowing strips, and progressive blur over images, use the `signature-ui` skill when it is installed.

## 1. Loading and progress

- **Reserve the space (CLS <= 0.1 is the CHECK, Google Core Web Vitals; the method is a CHOICE):** for example skeletons with the height and aspect ratio of the incoming content.
- **Load per region (CHOICE):** in dashboards and bento grids, scope skeletons per card so ready metrics appear while slow queries finish.
- **Avoid blank frames (CHOICE):** never show only a header above an empty box. On dark grounds, match raised surface lightness with subtle shimmer (off under reduced motion).
- **Local button loading (CHOICE):** lock button width so neighbours do not jump, block double submits, and set `aria-busy="true"`.
- **Progress for long waits (CHOICE):** beyond roughly 10 seconds, replace spinners with percentage, time/rate, or named stages (`Analyzing`, `Uploading`, `Finishing`).

## 2. Upload and batch feedback

- **Instant drag response (CHOICE):** react on drag-over (border colour, tint, copy switch to "Release to upload") and show file name and size on drop.
- **Visual media proof (CHOICE):** for media uploads, show a thumbnail, type, size, dimensions, status, and direct `Replace` / `Remove` actions instead of a filename alone.
- **Independent batch lanes (CHOICE):** in multi-item uploads or syncs, give each item its own status row and `Retry` button plus a summary (`3 of 5 done, 1 failed`). One failure must not block other items.

## 3. Empty, error, and offline states

- **Empty states (CHOICE):** separate first-time empty (value explanation plus one create/import action) from filtered-empty (zero matches plus `Clear filters`). Never leave an unexplained void.
- **Inline form errors (CHECK, WCAG 2.2 SC 3.3.1 A):** name the field in error and describe the error in text. By default (CHOICE), validate on blur or submit and place the message beside the field.
- **Preserve progress on failure (CHOICE):** keep the input, explain what failed and offer `Retry`. Announcing the async error is a CHECK (WCAG 2.2 SC 4.1.3 AA): `role="alert"` or `aria-live="polite"`.
- **Confirm destructive actions (CHOICE):** add confirmation friction before irreversible deletes or revocations, styled distinctly from safe primary actions.
- **Offline and stale state (CHOICE):** state when data is cached or edits are queued, disable live-only actions with a short reason, and reconcile on reconnect.

## 4. Motion: when to animate and when not

- **When motion helps (CHOICE):** clarify spatial continuity (drawers, dialogs, tab indicators, reordered items) or confirm direct manipulation.
- **When to skip (CHOICE):** skip decorative motion on frequent utility actions (shortcuts, rapid table edits, repeated filters). Speed beats choreography.
- **Cheap properties (CHOICE):** prefer animating `transform` and `opacity`. Animating size, position, or `backdrop-filter` costs layout or paint; measure it on a mid-range phone before keeping it.
- **Short durations (CHOICE):** keep standard UI transitions at 150 to 300 ms ease-out; avoid transitions over 400 ms.
- **Reduced motion (CHECK, WCAG 2.2 SC 2.3.3 AAA):** under `prefers-reduced-motion: reduce`, disable movement, scale, parallax, and auto-sliding; keep instant switches or opacity/colour feedback.

## 5. Scroll effects limits

- **Where scroll choreography fits (CHOICE):** marketing landing pages, portfolios, and product tours where pinning or scrubbing serves the story.
- **Where scroll hijacking fails (CHOICE):** do not add smooth-scroll hijacking or scroll-scrubbed effects to dashboards, admin panels, forms, settings, or reading views. Scope scroll libraries strictly to marketing routes.
- **Lightest tool (CHOICE):** use CSS or `IntersectionObserver` for simple reveals. Reserve GSAP (`useGSAP()` with `scope` and `contextSafe`) for real pinning or scrubbing. With Lenis plus GSAP, disable Lenis's RAF loop and drive both from `gsap.ticker`. Never animate one element with two engines.
- **Scroll safety (keyboard access is a CHECK, WCAG 2.2 SC 2.1.1 A):** disable smooth scroll under `prefers-reduced-motion: reduce`; mark inner scroll boxes (modals, code blocks, maps) with `data-lenis-prevent`; test keyboard scroll (`Space`, `PageDown`, `Tab`); call `ScrollTrigger.refresh()` after fonts and images settle.
- **Effect budget (CHOICE):** cap marketing pages at 1 or 2 signature effects. Dynamically import heavy WebGL or canvas components when visible, wire them to project tokens, pause offscreen, and profile on a mid-range phone.
