# Design system setup: from scratch, and into an existing project

> A design system standardizes measurement, spacing, typography and colour rules so the product stays consistent, design and development stay efficient, and the project can scale. This doc covers two cases: **(A) a project that starts from scratch** and **(B) fitting a system onto an existing, unsettled project** (retrofitting). They differ in approach, not in technique.

---

## Part A: a new project, five practical steps

Setting up the system at the start is the easiest case: once the rules are clear early, later design and technical debt does not build up.

### Step 1: define the foundations
Settle these first:
- **Colour palette:** primary, secondary, neutral and state (error, success) colours.
- **Typography:** font family, weights, scale.
- **Spacing:** the base unit and scale.
- **Border radius:** the corner rule (zero radius for a brutalist project, soft radius for a glassy one).
- **Shadows:** how shadows are used, or banned and replaced by tonal elevation.

No component is built before these five are settled: every component *applies* the foundations and never invents its own rule.

### Step 2: create design tokens
Tokens are **reusable** reference values for consistency. Semantic names replace raw values (`#007AFF`, `16px`):
- `primary-color` (colour)
- `spacing-16` (spacing)
- `heading-lg` (type)

**Rule:** a component never hardcodes a raw hex or px value; it always references a token. Theme changes (dark mode, a brand variant) then happen in one place.

### Step 3: build reusable components
The essentials: **buttons, inputs, cards, navigation.** These four are the backbone of every product; every other component (modal, dropdown, form group) is built from them. Make them solid first, then move to derived components.

### Step 4: add variants and states
Every component defines at least four states:
- **Default:** at rest
- **Hover:** feedback before the click or tap
- **Disabled:** not interactive
- **Error:** invalid or failed

Example: a button can be outlined by default and solid on hover. A state change makes a visible, meaningful difference; an opacity change alone is not enough.

### Step 5: document everything
> **A design system is a shared language.**

Without documentation a design system is just a design file, not a *system*. Documentation gives designers, developers and coding agents a shared language: which token is used when, which variant of which component exists for what.

---

## Part B: technical standards for a new system

Fill the five-step frame with these mathematical and technical standards.

### 1. Spatial system
- Build a **mathematical system** instead of spacing by eye.
- Base it on **16px**, the browser's default font size.
- Use an **8pt linear scale** (8, 16, 24, 32, 40…).
- Use **4pt half steps** for fine alignment, such as icons or tight text blocks.

### 2. Sizing strategy
Standardize one of two approaches per component:
- **Element first:** rigid components with predictable content (buttons, form fields) lock their height and width to the 8pt grid.
- **Content first:** areas with unpredictable content (data tables) are sized by the data inside plus **strict padding** around it.

> Document which component uses which strategy; mixing them makes the grid feel inconsistent.

### 3. Type scale and hierarchy
- Use a **modular ratio** (a multiplier such as 1.125 or 1.333) instead of random sizes.
- Round the results to the nearest **4px or 8px** to fit the grid.
- **Line height is inverse to font size:**
  - small text → loose line height (~1.5)
  - large heading → tight line height (~1.1)

### 4. Make the colour system mathematical
- Use modern, algorithmic colour spaces such as **OKLCH or HCT** instead of static hex codes. From one base colour you can derive the whole tonal scale (50-900) with perceptually even steps.
- Name colours by **semantic role**, not by hue: `primary`, `surface`, `error`, `on-primary`.
- With these names, a theme or brand change (several brand palettes in one product) keeps the token names and changes only the values.

### 5. Set up for agents from day one
- Do not leave the system only in a design tool. Write the colour, grid and type rules where coding agents read them: the project design skill (`.agents/skills/<project>-design/`), referenced from `AGENTS.md`.
- Connect design directly to code components (React with Tailwind, a component library such as shadcn/ui) so there is no gap between design and implementation.
- Writing the tokens at project start means the agent makes the right grid, colour and type decisions from the first day.

---

## Part C: retrofitting a system onto an existing project

Fitting an unsettled project to a new design system is **a matter of people and communication, not technique.** It is much harder than starting fresh.

### 1. Win over stakeholders
- For a business, the priority is **delivering value to users**, not a perfect spacing system.
- To managers: explain how the system speeds up development and cuts technical debt.
- To engineers: show that they will work from clearer requirements.

### 2. Start small (avoid the big bang)
- Moving the whole project overnight is frightening and risky.
- Start by converting **one simple, basic component**, such as buttons.
- Move step by step to sibling components such as form fields, so the team gains momentum and understanding.

### 3. Empower the implementers
- Dictating a design system's rules from above is like herding cats.
- Empower the engineers who apply it in code; let them be its **keepers**.

### 4. Measure and show the value
- After moving one small area (say, the icon workflow), stop and take **before and after numbers**.
- Short interviews with team members document the time saved.
- Use that data to win support for moving the rest.

### 5. Keep momentum, avoid limbo
- Have a clear vision and an end date for the migration.
- Half the project on the new system and half on the old is a **limbo** that makes delivering value harder than before.

---

## Summary: what comes first in each case

| | New project | Retrofit |
|---|---|---|
| **Biggest risk** | Not settling the rules at the start | A half-finished migration (limbo) |
| **Starting point** | Foundations (colour, type, spacing) | The simplest component (button) |
| **Main challenge** | Mathematical and technical discipline | People, communication, diplomacy |
| **Success measure** | Token consistency, complete docs | Measurable before and after numbers |
| **Key tool** | Project design skill plus token system | Stakeholder pitch plus small wins |

---

## Checklist

- [ ] Are the colour, type, spacing, radius and shadow rules written down from the start?
- [ ] Is every colour, spacing and font size a **semantic token** (not hardcoded)?
- [ ] Are buttons, inputs, cards and navigation solid and consistent?
- [ ] Does every component define default, hover, disabled and error states?
- [ ] Does spacing sit on an 8pt grid (plus 4pt half steps)?
- [ ] Does type follow a modular ratio, or were sizes picked at random?
- [ ] Are colours derived in an algorithmic space (OKLCH, HCT), or chosen by eye?
- [ ] Does the project design skill exist, and do agents know these rules?
- [ ] (Retrofit) did the migration start with one small component, or was a big bang tried?
- [ ] (Retrofit) is there a measurable before and after?

---

### Closing principle
For new projects, the best path is to set the system with **mathematical rules plus code and agent integration**. For existing projects, **diplomacy, small wins and empowering the team** make the system stick. Either way the goal is the same: a design system is a shared language.
