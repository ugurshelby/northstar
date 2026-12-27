# Design guide: what to pick, and what not to combine

Used by the design step of the install (`references/08-design.md`). Read once, decide, record the choice in the project design skill.

## 1. Library docs (`library/`)

| Doc | Use it for |
|---|---|
| `universal-design-principles.md` | Base principles every UI follows (hierarchy, consistency, feedback, accessibility) |
| `ux-laws-reference.md` | UX laws (Fitts, Hick, Miller, Jakob, recognition over recall) behind layout and interaction choices |
| `platform-design.md` | Web and mobile layout rules: grid, navigation, tap vs hover, safe areas, dark mode, loading states |
| `design-system-architecture.md` | Token and component architecture: ownership, naming, theming |
| `design-system-setup.md` | Building a design system from scratch (5 steps, 8pt grid, modular type scale, OKLCh colour) or retrofitting one into an existing project |
| `premium-design-philosophy.md` | Why restraint reads as quality; brand-level reasoning for minimal, precise interfaces |
| `colours/60-30-10-colour-rule.md`, `colours/best-colour-combos.md` | Colour proportion rule and tested palettes |
| `typography/best-font-pairings.md`, `typography/cinematic-fonts-reference.md` | Font pairings and display faces |
| `design-styles/*.md` | Full specs of one style each: bento grid, brutalist, card-based, dark-mode-first, editorial, glassmorphism, neo-brutalism, neumorphism, swiss |
| `design-techniques/loading-states-process-feedback.md` | Loading, progress, empty and error states |
| `design-techniques/progressive-blur-card-design.md` | Progressive blur card technique |
| `design-techniques/scroll-motion-stack.md` | Smooth scroll and scroll animation on landing pages (Lenis, GSAP `useGSAP`, ready-made effect components); where not to use them |
| `trends/2026-design-trends.md` | Current trends and where they fit or clash |

Every UI project uses the first five as background; the rest only when the chosen direction calls for them. Copy adapted excerpts, not whole files, into the project design skill.

## 2. External design skills

Design and motion skills are not part of this repository. `../catalog/design.md` lists the vetted ones with their source, license and fit; `../catalog/bundles.md` shows which ones go together for each kind of project. They are proposed and installed through `references/11-skills.md`.

## 3. Combination rules

- **One aesthetic direction at a time.** Direction skills (for example `taste-skill`, `ui-ux-pro-max`, `frontend-design`) contradict each other on fonts, colour and layout. A project with its own established language may use none of them.
- Interaction-physics skills (`apple-design`, `gestures`) define feel, not look; they combine with any direction.
- Motion review, animation build and audit, library pickers and design-guideline reviews are process tools; they combine with any direction.
- The project design skill always wins. A skill rule the project does not follow is written under "Project overrides" in the project design skill; the installed skill file is not edited.

## 4. Typical selections

| Project | Library docs | External skills (see the catalog) |
|---|---|---|
| New marketing or portfolio site | principles, colour, typography, one style doc, `design-techniques/scroll-motion-stack.md` | one direction (usually `taste-skill`), `review-animations`, GSAP skills only for scroll storytelling |
| Data dashboard or internal tool | principles, UX laws, platform, design-system docs | `web-design-guidelines`; a direction only when there is brand work |
| Mobile-first app with gestures | principles, platform | `apple-design`, `gestures`, `animate`, `review-animations`, the Expo skills when the stack is Expo |
| Existing UI to improve | all base docs | `web-design-guidelines` for the audit, then the direction the audit confirms, `improve-animations` if motion matters |
| Launch visuals (store screenshots, README, social, ads) | principles, colour, typography | Northstar's own `appshot` skill (`../skills/appshot/SKILL.md`); `logo-design` first when there is no mark or app icon |
| Statistics, list, archive or profile screens that need more polish | principles, `design-techniques/progressive-blur-card-design.md` | Northstar's own `signature-ui` skill (`../skills/signature-ui/SKILL.md`), with any direction: it carries structure and behaviour, the project keeps its colours and type |

Unused docs are deleted from the project copy after the choice.
