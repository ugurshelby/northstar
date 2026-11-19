# Design system architecture

> A token and component architecture shared by web and mobile. Platform-specific **grid, navigation and touch** rules are in `platform-design.md`; this file covers only the token and component **architecture**, not layout.

---

## 1. Philosophy: the ownership model

Consuming component libraries as closed npm packages is hidden technical debt: every need outside the package's roadmap forces fragile CSS overrides and `!important` wars. The **ownership model** (inspired by the shadcn/ui and Radix architecture) copies the component's raw source straight into the repository instead.

Three parts:
- **Radix UI (behaviour):** does the heavy accessibility work: focus traps, keyboard navigation, ARIA state. Reskinning never breaks the critical interaction.
- **Tailwind CSS (visual style):** a utility-first visual layer; `tailwind-merge` and `cn()` resolve specificity conflicts.
- **Design tokens (single source of truth):** variables that keep design intent in sync across the design tool, code and platforms.

### Four-step customization pipeline

1. **Install:** pull the raw primitive with the CLI.
2. **Tokenize:** set the global tokens to the brand theme.
3. **Wrap:** add behaviour without changing the base file (for example a loading state).
4. **Compose:** combine several primitives into complex "organisms".

---

## 2. Two-tier token architecture

- **Tier 1, primitive (definition) tokens:** raw values without context (`blue-500`, `size-8`, `font-weight-400`). The single source of truth for palette and scale.
- **Tier 2, semantic and composite tokens:** map primitives to UI roles. A **semantic** token defines one role (`color-background-brand`); a **composite** token groups several primitives into one functional object (`typography-heading-large` → font family, size, line height).

### Naming convention, five parts

`type-role-intention-variant-state`: a scheme a regex can check, predictable for both people and agents.

| Part | Level | Meaning | Example |
|---|---|---|---|
| 1 | Type | Category of the design property | `color`, `spacing`, `typography` |
| 2 | Role | The UI element it targets | `background`, `content`, `padding` |
| 3 | Intention | Functional purpose or meaning | `primary`, `success`, `error`, `brand` |
| 4 | Variant | A specific version of the intention | `default`, `muted`, `spacious` |
| 5 | State | Interaction state | `hover`, `focus`, `disabled` |

### Raw colour values

How colour tokens are stored depends on the Tailwind version in use; read the installed version's docs first.
- **Tailwind v3 setups:** store raw HSL channels in `globals.css` **without** the `hsl()` wrapper: `--primary: 221.2 83.2% 53.3%;`. This enables Tailwind's opacity modifier (`bg-primary/50`) without a token per transparency level; storing the full `hsl()` string breaks it.
- **Tailwind v4 setups:** store full colour values (typically `oklch(...)`) in the theme variables; opacity modifiers work through `color-mix()`.

---

## 3. Accessibility-first tokens and WCAG

Accessibility is a basic constraint of the architecture, not a later patch. Legal requirements such as the European Accessibility Act build it into the code. Systems using this semantic structure have reported System Usability Scale scores of up to 86: structured naming raises developer confidence.

### The "on" modifier: a visual contract

For WCAG AA (4.5:1 contrast for text), use the **"on" modifier**: `color-content-default-on-brand`. The name tells the developer the value has been checked for contrast **only** on `color-background-brand`; no manual contrast test is needed at build time.

Generic naming (`interactive-01`, `text-01`) needs safe pairs checked by hand and adds cognitive load. Semantic naming removes that uncertainty.

---

## 4. Inclusive communication: symbols and colour blindness

Colour is a channel of communication. About 8% of men and 0.5% of women have colour vision deficiency (CVD), mostly red-green. Instead of the narrow framing (colour blindness is a contrast problem), take the broad one (it is a communication problem): people with CVD do not lose a colour's *meaning*, they see its hue differently, and rely on muscle memory and position.

| Intention | Meaning | Strategy | Safe token pair |
|---|---|---|---|
| Success | Passed, safe, saved | Keep green; support with an icon (✓) | `color-content-on-success` |
| Warning | Caution | Keep yellow or amber; a secondary text hint | `color-content-on-warning` |
| Danger | Critical, delete | Keep red; positional consistency required | `color-content-on-danger` |
| Info | Neutral, detail | Blue; in informational callouts | `color-content-on-info` |

**Architecture rule: never rely on colour alone.** Every paired action (reject on the left, accept on the right) stays **positionally** consistent; layout flips between screens are banned. For a colour-blind user, position is the main fallback for understanding intent. "Colour-blind modes" that dull the palette are banned too: keep meaningful colours and support them with icons, text and position.

---

## 5. Component engineering: wrappers and composition

**Golden rule:** never change base primitives directly. Editing `button.tsx` for business logic welds that feature to the base code and creates a merge nightmare on system updates.

- **Wrapper pattern:** instead of changing `button.tsx`, create a wrapper (`LoadingButton`). The base primitive stays pure and style-only (Radix handles behaviour); the wrapper owns state and special props. Examples: `LoadingButton` (internal pending state plus spinner), `ConfirmButton` (a destructive action wrapped in a Radix `AlertDialog`), `CopyButton` (clipboard API plus a success state toggle).
- **Composition pattern:** combine several primitives (`Card`, `Label`, `Switch`) into complex organisms (a settings card); one pattern captures all the interaction logic and layout for the team.
- **CVA versus `className`, the rule of three:** when the same Tailwind class set repeats in **3+ places** in a component, code it as a CVA variant. One-off adjustments can use the `className` prop; they are implementation details, not part of the system.

### Decision guide

| Need | Use | Strategy |
|---|---|---|
| A new visual style for a button | CVA variant | Extends the base primitive |
| Specific behaviour (clipboard) | Wrapper pattern | Extends without changing the primitive |
| A reusable multi-part layout | Composition | Combines primitives into a pattern |
| A non-standard, new component | Semantic pairing | `on-` tokens skip the manual contrast test |

---

## 6. Maintenance and engineering checklist

A design system is a people project; its success depends on the team following its conventions. Documentation offers visual, practical, clear decision guides; without them components multiply needlessly.

### File organization

- `components/ui/`: base primitives (raw shadcn files). Touch as little as possible.
- `components/custom/`: wrappers that add behaviour or logic.
- `components/patterns/`: composed organisms built from several primitives.
- `lib/utils.ts`: shared helpers (the `cn()` helper).

### Engineering checklist

1. **Merge with `cn()`.** Never join class strings by hand; it resolves Tailwind specificity conflicts.
2. **Keep ARIA.** Never remove the `aria-*` attributes Radix provides; they are assistive technology's single source of truth.
3. **Pin Radix versions** in `package.json` to avoid surprise breakage from upstream updates.
4. **Commit separately.** When adding a component, commit the untouched base version first, then the customizations. That keeps a clean diff history for later maintenance.
5. **Avoid hardcoding.** Use semantic tokens (`bg-primary`) instead of raw utilities (`bg-blue-500`); the system stays themeable and dark mode works by default.
6. **Write JSDoc.** Every custom wrapper documents its props and purpose; coding agents then use the component correctly.

### Three pillars

1. **Ownership:** we treat the source as our own and evolve it without dependency friction.
2. **Semantic clarity:** every token and component name is a visual contract for intent and accessibility.
3. **Universal customization:** wrappers and composition give clear, standard ways to extend; base primitives stay stable and updatable.
