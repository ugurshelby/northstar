# Platform design: web and mobile

> One file for both platforms: the **shared base** (spacing, contrast, dark mode, loading states) once, and what is platform-specific (grid, navigation, tap versus hover, safe areas) in separate sections. For the token and component **architecture** (ownership model, naming), see `design-system-architecture.md`; this file covers only **layout and UX** rules.

---

## 1. Shared base (web and mobile)

### Cognitive load

- DO split complex work into small steps in sequence.
- DO cut the number of options where reaction time matters (Hick's Law).
- DO use progressive onboarding: do not show advanced features first; introduce them once the core interaction is understood.
- DON'T overwhelm people with a dense, crowded interface; make the recommended option or main path clearly stand out.

### 8pt spacing scale

- DO use an 8pt baseline grid for all vertical and horizontal spacing, on this exact scale: `8, 16, 24, 32, 40, 48, 64`.
- DO use a 4px step scale for micro distances such as icon to label.
- DO follow Gestalt proximity: small values (4-8px) for closely related elements, larger values to separate sections.

### Typography: reading comfort

- DO keep heading line height tight (1.1-1.3) so blocks stay compact.
- DO derive heading sizes from a consistent modular scale (for example 1.25, the major third).
- DO limit font families to two at most: one functional UI and body font, optionally one contrasting display font.

### Colour and contrast (WCAG 2.2 AA)

- DO keep at least 4.5:1 contrast for normal text (3:1 for large text: 18pt regular or 14pt bold).
- DO keep at least 3:1 contrast for UI components and icons against neighbouring colours.
- DO separate functional semantic colours from brand colours: green for success, yellow or orange for warning, red for errors and destructive actions, blue for information.
- DON'T use colour as the only visual cue; always support it with text, an icon or a border pattern.

### Dark mode

- DO use deep chromatic neutrals for dark backgrounds (`#0f0f0f`-`#1a1a1a`); pure black (`#000000`) causes harsh halation against light text.
- DO raise the lightness and lower the saturation of accent colours in dark mode; bright light-mode accents "vibrate" on a dark ground.
- DO theme with semantic design tokens (`--color-surface-base`, `--color-text-primary`); never hardcode raw hex values.

### Cards

- DO let a card stand for exactly **one** concept with **one** primary action.
- DO keep summary text inside a card under 100 characters.
- DON'T show homogeneous data (to be sorted or compared) as cards; use a list or table.
- DON'T let different heading or text lengths break card heights; truncate systematically or enforce a fixed aspect ratio.

### Forms and inputs

- DO put an error message right next to the field that caused it, with colour plus an icon.
- DO validate inline, but only after the user has finished the field.
- DON'T bury critical form errors in tooltips: hover is not always possible (never on touch), and a warning icon is easy to miss.

### Loading and system state

- DO use a skeleton screen with content placeholders for full-page loads; it builds the mental model of the layout at once.
- DO use an explicit progress bar for operations that take more than 10 seconds, not just a spinner.
- DON'T use an empty frame skeleton (only header and footer around a blank area); it feels like a broken app. Always imitate the content structure.

### General anti-patterns

- DON'T rely on hover alone; never hide a critical action or error explanation entirely behind hover (it blocks keyboard users and touch devices).
- DON'T use colour as the only cue (said twice on purpose: it is broken that often).

---

## 2. Web: desktop, mouse and keyboard

### Interaction

- DO use screen edges as infinite targets: the cursor stops at the edge, which makes targeting fast (a navbar on the top edge).
- DO add a command palette so power users can skip deep menus.

### Navigation hierarchy

- DO choose the navigation pattern from the information architecture: sidebar navigation for feature-rich SaaS with frequent context switches.
- DO use a mega menu for web apps with large content libraries or complex category trees; it shows relations without deep clicking.
- DON'T hide primary navigation behind a hamburger menu on desktop when there is enough horizontal room.

### Grid and container

- DO use a 12-column grid on desktop; it splits flexibly into 1, 2, 3, 4 or 6 columns.
- DO cap the main content container at 1200-1440px; centred content without a max width on ultra-wide (1920px) screens gives a broken layout and unreadable line lengths.
- DO handle fluid responsiveness with CSS flexbox and grid (and container queries) rather than rigid media queries alone.

### Typography (web)

- DO keep body text lines at 50-75 characters (`max-width: 66ch`).
- DO keep body text line height at 1.5-1.7.
- DO consider the system font stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI'`) for dashboards: zero load time and native familiarity.

### Hover and focus

- DO show hover states with a low-emphasis animated fade (opacity 4-12%), signalling interaction without distraction.
- DO design a highly visible focus state for keyboard navigation; do not rely on the browser's default outline if it does not reach 3:1 contrast.

### Dashboard components

- DO group related complex data sets with tabs, so context is kept without a new page.
- DO keep stat cards plain: metric, label, trend indicator. A stat card that needs a tooltip to be understood has failed.

### Table versus card

- DO use a list or table for homogeneous data that is sorted or compared (analytics, user directories).

---

## 3. Mobile: touch

### Thumb zone and ergonomics

- DO place primary CTAs in the bottom third of the screen, the thumb's natural resting zone.
- DO minimize thumb travel between consecutive controls (put "Send" right after the last form field).
- DON'T put primary actions in the top right corner; it strains the thumb.
- DO use screen edges as infinite targets, without risking swipe overshoot.

### Grid and safe areas

- DO use a 4-column grid for the standard mobile viewport (375px).
- DO keep a 16px layout margin and 16px column gutter, so content never touches the screen edge.
- DON'T copy the desktop 12-column grid to mobile; columns shrink to about 19px and the hierarchy breaks.
- DON'T ignore OS safe areas; use `env(safe-area-inset-*)` on the web and the platform's safe-area APIs in native apps (on current iPhones roughly 59px at the top for the status bar and notch, 34px at the bottom for the home indicator).

### Typography (mobile)

- DO keep the base body size at 16px or more (17pt on iOS).
- DO limit the type hierarchy to three main sizes (small, medium, large); when space is tight, build hierarchy with weight and opacity.
- DON'T go below 14px for standard body or label text, or below 11pt for captions.
- DO keep lines at 30-50 characters and line height at 1.3-1.5.
- DON'T put pure black (`#000000`) text on pure white; soften the contrast slightly to reduce eye strain.

### Navigation

- DO use a bottom navigation bar for primary destinations, so core features stay within thumb reach.
- DO use a hamburger (off-canvas) menu only for secondary, non-critical links.
- DON'T hide primary navigation behind a hamburger when the app has only a few core sections.

### Touch targets

- DO give every interactive element a touch target of at least 44×44px.
- DO leave enough padding between targets to prevent mistaken taps.
- DO give instant, high-emphasis visual feedback on press (ripple or overlay).
- DO use light haptic feedback for destructive actions and success confirmations.

### States (mobile)

- DO drop disabled elements to 38% opacity and remove their elevation.
- DO format form data automatically (phone numbers, dates) so people do not have to guess the format.

### Mobile anti-patterns

- DON'T scatter actions across the four corners of a card; group secondary actions predictably at the bottom, and use an overflow menu when there are more than two.
- DON'T use sneaky or deceptive patterns: never push people into an action they did not want, and never make a destructive action look like the primary one.
- DON'T mix more than three levels of contrast; when everything stands out, nothing does.
