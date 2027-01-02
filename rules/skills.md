# Skills: what we have and what is worth adding

A strong model needs a skill for three things: a real tool, up-to-date facts about a product, or the owner's own taste and method. Skills that only repeat general advice cost attention and are not listed.

## Northstar's own

First-party skills live in their own repositories at `https://github.com/ugurshelby/<name>` and are not copied into projects. Install per machine with `npx skills add ugurshelby/<name> --skill <name> -g -a <agent>` (omit `-g` for one project). Installing still needs the owner's yes.

| Skill | Replaces | Use it for | Source |
|---|---|---|---|
| `northstar-design` | `design-foundations`, `signature-ui` | choosing a visual direction, setting up or repairing a design system, measurable interface checks, and seven ready UI patterns | [ugurshelby/northstar-design](https://github.com/ugurshelby/northstar-design) |
| `northstar-orchestrator` | `orchestrator` | handing scoped work to other models and checking the diff | [ugurshelby/northstar-orchestrator](https://github.com/ugurshelby/northstar-orchestrator) |
| `northstar-appshot` | `appshot` | store, README, social and ad images from real product screens | [ugurshelby/northstar-appshot](https://github.com/ugurshelby/northstar-appshot) |

`agent-browser` is Vercel's tool and is no longer a Northstar skill (see the catalogue below).

## Design work

The project's own design skill, `.agents/skills/<project>-design/SKILL.md` (template in `templates/agents/skills/project-design/`), decides colours, type, spacing and tone. Existing products keep their look unless the owner wants a new one. `northstar-design` helps to write it and adds interaction patterns in that look. At most one outside direction skill at a time. Record the direction and the date in `state.json`, `design`.

## Outside catalogue: skills, repositories and tools

Nothing here is installed automatically. At install only the list is shown; later, ask in one line when an entry fits the current work. A refused one is not proposed again. Checked on 17 November 2026 unless noted. Read the current files and verify any licence marked `check` before proposing.

| Entry | Use when | Source | Licence | Watch for |
|---|---|---|---|---|
| `agent-browser` (tool) | driving a real browser for interactive checks, forms and screenshots | Vercel (`agent-browser`) | check | Vercel tool, no longer ours; check source before installing |
| `playwright-cli` | repeatable browser tests and screenshots | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) (`b21724888b81`) | check | wants a global install; prefer a pinned project dependency. Not needed next to `agent-browser` for one-off checks |
| `supabase`, `supabase-postgres-best-practices` | the project uses Supabase or Postgres | [supabase/agent-skills](https://github.com/supabase/agent-skills) (`c9be0e931b79`) | check | |
| `react-best-practices` | React or Next.js performance work | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) (`1a2c79d4e6c4`) | none | no licence file: install and link only, copy nothing |
| `stripe-best-practices` | Stripe payments | [stripe/ai](https://github.com/stripe/ai) (`2f0d00c931e7`) | check | the account, live mode and prices are the owner's |
| `resend`, `react-email` | sending e-mail with Resend | [resend/resend-skills](https://github.com/resend/resend-skills) (`0b003d3c4c7d`) | check | the account, live mode and prices are the owner's |
| `workers-best-practices`, `wrangler` | Cloudflare Workers | [cloudflare/skills](https://github.com/cloudflare/skills) (`5108325eccea`) | check | |
| `expo-native-ui`, `expo-router`, `eas-app-stores` | Expo apps, store release | [expo/skills](https://github.com/expo/skills) (`dfdebcc6c4c1`) | check | the release skill installs its tool globally |
| `gsap-react`, `gsap-scrolltrigger` | scroll storytelling on marketing pages | [greensock/gsap-skills](https://github.com/greensock/gsap-skills) (`aed9cfd32777`) | check | never on dashboards or forms |
| `security-audit` | a full audit before launch, or after sign-in, payment or personal data changes | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) (`c1c8a8c14710`) | check | |
| `web-quality-audit` | measuring speed, accessibility and search basics before launch | [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) (`afa8da942115`) | check | record the measured numbers |
| `logo-design` | a product without a mark or app icon | [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill) (`9e92d677c1c4`, 16 December 2026) | check | its library holds other companies' trademarks: look, never copy |
| `pixelfx` | pixel-art effects for games | [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx) (`5294518ce7c7`, 16 December 2026) | check | ignore its publishing section and remote install script |
| `CLI-Anything` (tool, not installed) | generating command line tools for a program from its source when it has neither its own command line nor MCP | [HKUDS/CLI-Anything](https://github.com/HKUDS/CLI-Anything) (`34f519533bc1`, seen 31 December 2026) | Apache-2.0 | install one reviewed package from a fixed commit, never the hub |
| `Obscura` (tool, not installed) | light headless browser for many simple pages when `agent-browser` is too heavy | [h4ckf0r0day/obscura](https://github.com/h4ckf0r0day/obscura) (`v0.3.0`) | Apache-2.0 | has bot-detection evasion, not to be used; code not reviewed |

## Adding one

1. Propose it in one line when a real need appears, then in plain words: what it does here, what changes for the owner, what it costs. Do not repeat a refused proposal (record it in the decisions file).
2. Check the source, licence and recent activity, and read every file. Refuse a skill or tool that hides actions, skips confirmations, disables checks, reads secrets, runs remote code, sends usage data without asking, or overrides the owner.
3. After the yes, install the single skill at the checked commit: `npx skills add <owner>/<repo>@<full commit> --skill <name> -a <agent> -y`. Use `-g` when several projects need it, so there is one copy. Look up a short commit's full form first.
4. Write one line in `AGENTS.md`, "Skills": what it is for here and which project rule wins over it. Record name, source, commit and date in `state.json`.
5. An update is a new review of the difference and a new yes. A lesson learned is added to a skill only after the owner's yes. Propose removing what the project stopped using, together with its lines.
