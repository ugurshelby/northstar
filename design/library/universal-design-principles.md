# Universal design principles

> **Where it sits:** this doc stands **above** every other design doc (the 60:30:10 colour rule, premium design philosophy, progressive blur card, loading states, design system setup, cinematic fonts, `platform-design.md`, `design-system-architecture.md`, and each project's own design skill). Those are *style* or *platform* layers; this is the base that holds for **every** visual or digital product: mobile app, website, dashboard, a single social post, a slide, an email.
>
> **Key distinction:** this doc does not dictate an aesthetic. Minimal, brutalist, maximalist or cinematic: these principles define not *which* style you pick but *how* that style must behave. A brutalist zero-radius world and a soft glassy one do not conflict here; both follow the same base principles (hierarchy, consistency, accessibility, feedback) in different visual languages.

---

## 0. In one sentence

> **Design is the discipline of getting the right message or action across as fast as possible with the least load on the user's mind, without ever trading the user's cognitive and emotional well-being for efficiency.**

That sentence is the root of all seven principles below.

---

## Principle 1: hierarchy and one focus

Every screen, card, page or single visual (a static social post included) has **one** most important thing. If there is a second "primary", one of them is demoted.

- **Squint test:** squint, or blur the design in your tool. One thing should still stand out (heading, CTA, hero image). If several do, the hierarchy is broken.
- **Static content too:** even without interaction (a social image, a slide), where should the eye go? Choose that one point and push everything else back to serve it.
- **Emphasis is a currency.** The more places it is spent, the less it is worth (see the 60:30:10 colour rule, the colour-specific form of this principle).

---

## Principle 2: managing cognitive load

The human brain has limited processing capacity; design's job is not to strain it.

- **Hick's Law:** decision time grows with the number of options. Keep options to a minimum at critical moments (checkout, onboarding, the primary CTA).
- **Progressive disclosure:** do not show advanced or rarely used features first; introduce them after the core interaction is understood.
- **Chunk it:** present a complex task as small steps in sequence, not as one big form.
- **F and Z patterns:** in text-heavy content, put the key words in the first two words of a heading; on landing pages, follow the natural diagonal scan (logo top left, value proposition centre, CTA bottom right).

---

## Principle 3: systems, not whims

No value (colour, spacing, font size, corner radius) is chosen by eye; each comes from a **system** (scale, token, grid).

- **Design tokens (platform independent):** use semantic names (`color-primary`, `spacing-16`) instead of raw values (`#3B82F6`, `16px`). Think in two layers:
  - **Primitive (definition) tokens:** raw values (`blue-500`, `spacing-8`), the single source of truth for palette and scale.
  - **Semantic (composite) tokens:** tie a raw value to a UI role (`color-background-brand`, `typography-heading-large`).
- **Naming scheme (five parts):** `type-role-intent-variant-state` (for example `color-content-default-on-brand`). Readable by both people and coding agents, and checkable with a regex.
- **The 8pt grid is nearly universal:** web and mobile spacing runs `4, 8, 16, 24, 32, 40, 48, 64`, with 4pt half steps for fine alignment. A consistent default, not a law; a project that picks another unit (say 6pt) applies it with the same discipline.
- **Type follows a modular ratio** (a multiplier such as 1.125, 1.25 or 1.333), never random sizes. Line height is inverse to font size: small text gets a loose 1.5-1.7, large headings a tight 1.1-1.3.
- **Why:** without a system every new screen invents its own rules; that creates inconsistency and design and technical debt (see `design-system-setup.md`).

---

## Principle 4: consistency is accessibility

The more consistent position, behaviour and visual language are, the less people have to think. That is not only convenience; **it is accessibility itself.**

- **Positional consistency:** paired actions (confirm and reject, yes and no) always sit in the same place, for example reject on the left, confirm on the right. For colour-blind users this is a primary feedback channel: even when the colour is lost, position and muscle memory pick the right action.
- **No layout flips:** screens of the same kind (all settings pages, all form flows) keep the same basic layout logic.
- **Standard interaction states:** every interactive element marks at least four states (default, hover or focus, disabled, error) in a consistent visual language. They may *look* different per project, but they must *exist* in every project.

---

## Principle 5: accessibility and more than one channel

Colour is a channel of communication, but never the **only** one.

- **Contrast:** normal text at least 4.5:1, large text (18pt+, or 14pt bold) at least 3:1 (WCAG 2.2 AA). Non-text UI parts (borders, icons) at least 3:1 against neighbouring colours.
- **Never colour alone:** success, error and warning are never shown by colour alone; an icon, text or pattern always goes with it. About 8% of men have red-green colour blindness; they do not lose the *meaning* of a symbol, only see its *colour* differently, so icon, position and text keep carrying the meaning.
- **"On-" modifiers:** a token's name says which ground it guarantees contrast on (`color-content-on-brand`). That makes manual contrast checks unnecessary and prevents errors at the naming level.
- **Dark mode is surface lightness, not shadow:** shadows disappear on a dark ground; hierarchy comes from surface tones that lighten layer by layer (`#121212 → #1E1E1E → #383838`). Prefer deep chromatic neutrals to pure black (`#000000`); pure black creates a harsh halo against light text.

---

## Principle 6: feedback and honest state

The system always answers "what state am I in right now?"; uncertainty breeds distrust.

- **Loading:** for full-page loads, use a **skeleton that mirrors the layout** instead of an indeterminate spinner; when a process can pass 10 seconds, show a concrete progress bar (percentage or time). Keep spinners for small, local spots (inside a button).
- **Errors:** an interrupted process never forces a restart; people continue where they stopped (inline retry).
- **Many items:** one item's failure never blocks the others; each item carries its own state.
- **In static design:** even without interaction (an image, a cover), never leave unclear what the screen or image stands for and what the viewer should think. That is honest state too.

*(Extended in `design-techniques/loading-states-process-feedback.md`.)*

---

## Principle 7: restraint and user well-being

Efficiency and engagement are not design goals on their own; design also looks after people's cognitive and emotional health.

- **Less noise, more trust.** Clutter looks desperate; simplicity signals authority and trust (see `premium-design-philosophy.md`).
- **"Efficiency at all costs" is a trap.** Automating every interaction or optimizing every moment for engagement can push people into passive consumption and de-skilling (their own abilities wasting away). Question why a feature exists: *does it serve a real need, or only create a feeling of being busy?*
- **Meaningful friction is sometimes right.** Removing all friction is not good design; for sensitive or irreversible actions, a deliberate confirmation step protects people.
- **Transparent decisions:** give people at least a minimal clue to what a system (algorithm, automation) is doing; instead of a raw black-box result, offer a layer that lets them build their own understanding.
- **This weighs most in social and emotional products, but holds everywhere as a base principle:** an interface that does not manipulate or drain people, and respects them.

---

## Platform and context: what changes when

The seven principles stay fixed; **implementation details** change by platform:

| Platform or context | What changes | Principle that stays |
|---|---|---|
| Mobile (touch) | Bottom nav, 44×44 px minimum touch target, thumb-zone CTA placement, no hover | Hierarchy, accessibility, feedback |
| Web (desktop) | 12-column grid, sidebar or mega menu, separate hover and focus states, 1200-1440 px max container | Hierarchy, consistency, systems |
| Static visual (social post, slide) | No interaction; the message lands in one frame | Hierarchy (1), restraint (7) |
| Dashboard or SaaS | Dense information, tab or sidebar navigation, data tables | Cognitive load, systems |
| East Asian markets | Higher information density builds trust (see `premium-design-philosophy.md` §9) | The same seven principles, calibrated for density |

---

## Document hierarchy

```
Universal design principles (this doc)
        │  base, independent of style and platform
        ▼
Platform layer: platform-design.md
        │  grid, type and interaction details per platform
        ▼
Style and philosophy layer: premium design philosophy, cinematic fonts,
        │  progressive blur card, 60:30:10 colour rule, loading states
        │  how it should look and feel
        ▼
The project's design skill (.agents/skills/<project>-design/)
           the concrete, project-specific application of the three layers above
```

**Conflict rule:** a lower layer never contradicts a higher one; it only makes it concrete. For example, a project's "zero shadow" rule is a brutalist reading of "dark mode is surface lightness" in principle 5; it applies it, it does not contradict it.

---

## Checklist (any project)

- [ ] Does this screen or image have one "most important thing"? (squint test)
- [ ] Are options at the critical moment kept to a minimum?
- [ ] Does every value (colour, spacing, font) come from a token or scale, or by eye?
- [ ] Do actions of the same kind sit in the same place everywhere?
- [ ] Is any information carried by colour alone? (icon or text support?)
- [ ] Do contrast ratios meet WCAG AA?
- [ ] Is dark mode built on surface lightness, not shadows?
- [ ] Do loading, error and multi-item states give people honest information?
- [ ] Does this feature really serve people, or only create a feeling of being busy?

---

### Sources
A high-level synthesis of: design foundations research (foundations, tokens, components, retrofitting), slow technology and well-being research (cognitive and emotional well-being principles), `design-system-architecture.md` (token architecture, ownership model, "on-" modifiers for web and mobile) and `platform-design.md` (touch ergonomics and mobile grid, desktop grid and mouse and keyboard interaction). Platform details are in the platform layer, style details in the style layer docs.
