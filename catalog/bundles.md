# Bundles: which skills go together, by kind of project

The starting point for a skill proposal (`references/11-skills.md` §3). Each bundle names the jobs, the skills that do them, how they hand work to each other, and what the owner gets. The agent trims a bundle to the project's real stack and phase, and adds the matching rows from [platforms.md](platforms.md). Details and fit notes for every skill are in the domain files; the status of each is there too.

Skill names are written `repo: skill`. "Core" means the core bundle below.

---

## Core: every project with real code

| Job | Skill |
|---|---|
| Find the real cause of a bug | `obra/superpowers: systematic-debugging` |
| Prove the bug, then the fix, with a test | `obra/superpowers: test-driven-development` |
| Check before saying "done" | `obra/superpowers: verification-before-completion` |
| Catch bugs in a change before it lands (optional) | `getsentry/skills: find-bugs` |

- **Flow:** bug report → `systematic-debugging` → `test-driven-development` (failing test, fix, passing test) → `verification-before-completion` → report to the owner.
- **Owner gains:** fixes that stay fixed, and "done" that comes with evidence.
- **How work changes:** each fix in a report shows "test failed before, passes now".

## Idea phase: the brief is still vague

| Job | Skill |
|---|---|
| Find out what the owner actually wants | `addyosmani/agent-skills: interview-me` |
| Sharpen the idea and test it against alternatives | `addyosmani/agent-skills: idea-refine` |
| Write it down as a decision-ready document | `phuryn/pm-skills: create-prd` |

- **Flow:** `interview-me` (one question at a time) → `idea-refine` → `create-prd` → the agent condenses it into the Northstar brief.
- **Owner gains:** a clear, written goal before any code exists, so later work can be checked against it.
- **How work changes:** a short interview at the start, then fewer questions later.

## Landing page or marketing site

| Job | Skill |
|---|---|
| A look that does not feel generic (pick one) | `Leonxlnx/taste-skill` or `anthropics/skills: frontend-design` |
| Motion that feels right | `emilkowalski/skills: review-animations` |
| Scroll storytelling (only if the page uses it) | `greensock/gsap-skills: gsap-react`, `gsap-scrolltrigger` |
| Words that convert | `coreyhaines31/marketingskills: copywriting` |
| Text that does not read as AI-written (pick one) | `blader/humanizer`, or `cursor/plugins: unslop` as a lightweight alternative |
| Fast, accessible, findable | `addyosmani/web-quality-skills: web-quality-audit` |

- **Flow:** direction skill sets the look → `copywriting` drafts → `humanizer` or `unslop` edits → build → `review-animations` checks motion → `web-quality-audit` measures before launch.
- **Owner gains:** a page that looks designed, reads like a person wrote it, and loads fast on a phone.
- **How work changes:** the agent shows measured speed and accessibility numbers with each version.

## Web app or SaaS, MVP phase

Core, plus:

| Job | Skill |
|---|---|
| React and Next.js done right (if the stack uses them) | `vercel-labs/agent-skills: react-best-practices` |
| Interface quality review | `vercel-labs/agent-skills: web-design-guidelines` |
| Use the app in a real browser and prove it works | `microsoft/playwright-cli: playwright-cli` |
| Database, payments, email (only what the stack uses) | rows from [platforms.md](platforms.md) |

- **Flow:** build a feature → `playwright-cli` walks through it like a user and takes screenshots → `web-design-guidelines` reviews the screen → core skills handle any bug found.
- **Owner gains:** every "done" feature comes with screenshots of it working; fewer surprises in the browser.
- **How work changes:** reports include what the agent clicked through and what it saw.

## Launch phase: any product going public

Add to whatever the project already runs:

| Job | Skill |
|---|---|
| Security review before real users arrive | `cloudflare/security-audit-skill: security-audit` |
| Speed, accessibility and SEO measured | `addyosmani/web-quality-skills: web-quality-audit` |
| Launch checklist | `addyosmani/agent-skills: shipping-and-launch` |
| See problems in production | `addyosmani/agent-skills: observability-and-instrumentation` |
| What could go wrong | `phuryn/pm-skills: pre-mortem` |
| What to measure and how | `coreyhaines31/marketingskills: analytics` |
| Planning the announcement | `coreyhaines31/marketingskills: launch` |
| Store, README, social and ad images from the real product | Northstar's own `appshot` skill (no install) |
| A mark, favicon and app icon (if the product has none) | `kaankiziltug/logo-design-skill: logo-design` |

- **Flow:** `pre-mortem` → `security-audit` and `web-quality-audit` (fix critical findings) → `shipping-and-launch` checklist → `observability` and `analytics` in place → `launch`.
- **Owner gains:** a launch with known risks handled, numbers to watch from day one, and a plan for getting attention.
- **How work changes:** the agent gives a go/no-go list before the owner pushes the button.

## Dashboard or internal tool

Core, plus `vercel-labs/agent-skills: web-design-guidelines` and `microsoft/playwright-cli: playwright-cli`. Add `nextlevelbuilder/ui-ux-pro-max-skill: ui-ux-pro-max` only when there is no visual direction yet. Add `supabase/agent-skills: supabase-postgres-best-practices` when data lives in Postgres.

- **Owner gains:** a calm, consistent interface and queries that stay fast as data grows.
- **Not used here:** scroll animation and marketing skills.

## Mobile app (Expo)

Core, plus:

| Job | Skill |
|---|---|
| Screens that feel native | `expo/skills: expo-native-ui` |
| Navigation | `expo/skills: expo-router` |
| Gestures and physical motion | `emilkowalski/skills: apple-design`, `gestures` |
| Motion review | `emilkowalski/skills: review-animations` |
| Store release (at launch) | `expo/skills: eas-app-stores` |
| App icon and mark (when there is none) | `kaankiziltug/logo-design-skill: logo-design` |
| Store screenshots and README images | Northstar's own `appshot` skill (no install) |

- **Owner gains:** an app that feels like it belongs on the phone, and a guided path to the stores.

## Content or search-driven site

`AgriciDaniel/claude-seo: seo`, `coreyhaines31/marketingskills: copywriting`, `blader/humanizer` (or `cursor/plugins: unslop` as a lightweight alternative), `addyosmani/web-quality-skills: web-quality-audit`.

- **Owner gains:** pages built to be found, written to be read.

## Existing or half-built project

| Job | Skill |
|---|---|
| Where the structure hurts, and what to fix first | `mattpocock/skills: improve-codebase-architecture` |
| Simplify without changing behavior | `addyosmani/agent-skills: code-simplification` |
| Audit the interface | `vercel-labs/agent-skills: web-design-guidelines` |
| Audit existing motion | `emilkowalski/skills: improve-animations` |

- **Flow:** `improve-codebase-architecture` report → owner picks → `code-simplification` with core skills guarding behavior.
- **Owner gains:** a clear picture of what is fragile, and fixes in order of value.

## Browser or 2D game

Core, plus:

| Job | Skill |
|---|---|
| Pixel-art effects, hits and sprite sheets | `patch-gg/pixelfx: pixelfx` (with its override, [platforms.md](platforms.md#games)) |
| The game in a real browser, with screenshots | `microsoft/playwright-cli: playwright-cli` |
| Store page, trailer stills and social images | Northstar's own `appshot` skill (no install) |

- **Flow:** build a mechanic → `pixelfx` adds the effect and its timing → `playwright-cli` plays it and captures frames → `appshot` turns the best frames into store and social images at launch.
- **Owner gains:** effects that look hand-animated instead of placeholder squares, and launch images without a designer.
- **How work changes:** each new effect comes with a contact sheet of its frames for the owner to judge.

## Scripts, data tools, CLIs

Core only. Add `trailofbits/skills: sharp-edges` when the tool handles credentials or other people's data.
