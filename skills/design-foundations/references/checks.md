# Measurable UI checks (web and mobile)

Every item below is a **CHECK**; the source is named in brackets. Success criteria marked AAA are goals, not requirements. Test in a real browser (and a touch device or emulator for mobile) before marking UI work done.

## Shared checks (web and mobile)

- **Text contrast (WCAG 2.2 SC 1.4.3 AA):** normal text >= 4.5:1; large text (>= 24 px regular or >= 18.67 px bold) >= 3:1. *Test:* DevTools contrast picker or axe-core across muted text, placeholders, dark mode, and text over the brightest image.
- **Non-text contrast (WCAG 2.2 SC 1.4.11 AA):** active borders, icons, chart marks, and focus rings >= 3:1 against adjacent colours. *Test:* inspect inputs, toggles, charts, and `:focus-visible` in both themes.
- **Not colour alone (WCAG 2.2 SC 1.4.1 A):** errors, status badges, inline links, and chart series also use text, icons, patterns, or consistent position. *Test:* enable grayscale emulation in DevTools Rendering; confirm every state reads clearly.
- **Keyboard and focus (WCAG 2.2 SC 2.1.1 A, 2.4.3 A, 2.4.7 AA, 2.4.11 AA):** every control is Tab-reachable, focus order matches visual order, and `:focus-visible` is clear and unobscured. *Test:* complete the flow by keyboard; confirm thick borders do not swallow outlines and sticky bars do not cover focused items.
- **Valid interactive markup (HTML Living Standard; WCAG 2.2 SC 1.3.1 A, 4.1.2 A):** never nest `<a>` or `<button>` inside another interactive element; use `<ul>`/`<li>` for card lists and real headings (`<h1>` to `<h3>`). *Test:* keep secondary card actions as DOM siblings; check roles and counts in the accessibility tree.
- **Live announcements (WCAG 2.2 SC 4.1.3 AA):** async errors, toasts, and live metrics expose `role="alert"` or `aria-live="polite"`. *Test:* trigger an update and inspect the live region in the accessibility tree.
- **Reduced motion and transparency (WCAG 2.2 SC 2.2.2 A, 2.3.3 AAA; CSS Media Queries Level 5):** honour `prefers-reduced-motion: reduce`; offer pause, stop or hide for content that moves, blinks or scrolls by itself for more than 5 s beside other content, and the same or a frequency setting for content that updates by itself, however briefly; swap glass for solid fills under `prefers-reduced-transparency: reduce` and `prefers-contrast: more`. *Test:* toggle each feature in DevTools Rendering.
- **Hover independence (WCAG 2.2 SC 1.4.13 AA; CSS Media Queries Level 4):** never gate critical actions or errors behind hover alone; wrap hover styles in `@media (hover: hover) and (pointer: fine)`. *Test:* tap controls in touch emulation; check for sticky hover states or unreachable tooltips.

## Web checks

- **Pointer target size (WCAG 2.2 SC 2.5.8 AA):** targets >= 24 x 24 CSS px (or 24 px spacing clearance). *Test:* measure icon buttons, close controls, and table actions in DevTools.
- **Reflow and zoom (WCAG 2.2 SC 1.4.10 AA, 1.4.4 AA):** zero horizontal scroll at 320 CSS px width; text scales to 200% without clipping or overlap. *Test:* verify `scrollWidth <= innerWidth` at 320 px and 375 px, plus 200% zoom.
- **Layout stability (Google Core Web Vitals):** CLS <= 0.1 across async loads, font swaps, and tab switches. *Test:* profile in DevTools Performance or Lighthouse; reserve skeleton and image heights.
- **Responsiveness (Google Core Web Vitals):** INP <= 200 ms on clicks, filters, and typing. *Test:* record interactions under 4x CPU throttling in DevTools.

## Mobile and touch checks

- **Touch target size (Apple HIG; Material Design 3; WCAG 2.2 SC 2.5.5 AAA):** targets >= 44 x 44 pt (iOS) or >= 48 x 48 dp (Android) without overlap. *Test:* inspect hit boxes on a 375 px viewport; verify borders do not exceed real clickable bounds.
- **Safe areas (Apple HIG; Android Edge-to-Edge):** fixed bars and full-bleed views use `env(safe-area-inset-*)` (with `viewport-fit=cover`) or native safe-area APIs; never hardcode px offsets. *Test:* verify in an iOS/Android simulator or notched device frame.
- **Mobile text size (platform defaults):** start body text at 16 px (web), 17 pt (iOS), or 16 sp (Android) and support the user's text size setting; keep web inputs at 16 px or more so iOS Safari does not zoom in. *Test:* check computed sizes on phone viewport.
- **Touch ergonomics (Apple HIG; Material Design 3):** keep primary nav and actions in lower thumb reach; avoid nested scroll boxes inside mobile cards. *Test:* check one-handed flow and vertical scroll on a phone or touch emulator.
- **Disabled controls (Material Design 3; WCAG 2.2 SC 1.4.3 exemption):** visually inactive without elevation (for example, 38% content opacity) and non-interactive. *Test:* check `disabled` / `aria-disabled` and keyboard behaviour.
