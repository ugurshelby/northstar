# Skills: what we have and what is worth adding

A strong model needs a skill for three things: a real tool, up-to-date facts about a product, or the owner's own taste and method. Skills that only repeat general advice cost attention and are not listed.

## Northstar's own

Installed once per machine, so every project sees the same single copy. They are not copied into projects.

| Skill | Use it for |
|---|---|
| `design-foundations` | choosing a visual direction, setting up or repairing a design system, measurable interface checks |
| `signature-ui` | the owner's favourite patterns with working code: press feedback, column chart, toggles and ranked list, flowing strip, image archive, lit background, progressive blur |
| `appshot` | store, README, social and ad images from real product screens |
| `orchestrator`, `agent-browser` ([source](https://github.com/ugurshelby/orchestrator-skills)) | handing work to other models and checking it; driving a real browser |

Missing on this machine: `npx skills add ugurshelby/northstar --skill <name> -g -a <agent>` for the first three, or with the plugin as `/northstar:<name>`. Installing still needs the owner's yes.

## Design work

The project's own design skill, `.agents/skills/<project>-design/SKILL.md` (template in `templates/agents/skills/project-design/`), decides colours, type, spacing and tone. Existing products keep their look unless the owner wants a new one. `design-foundations` helps to write it, `signature-ui` adds behaviour in that look. At most one outside direction skill at a time. Record the direction and the date in `state.json`, `design`.

## Outside skills worth proposing

Checked on 17 November 2026 unless noted. Read the current `SKILL.md` and scripts before proposing one.

| Skill | Commit | Use when | Watch for |
|---|---|---|---|
| [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli): `playwright-cli` | `b21724888b81` | repeatable browser tests and screenshots | wants a global install; prefer a pinned project dependency. Not needed next to `agent-browser` for one-off checks |
| [supabase/agent-skills](https://github.com/supabase/agent-skills): `supabase`, `supabase-postgres-best-practices` | `c9be0e931b79` | the project uses Supabase or Postgres | |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills): `react-best-practices` | `1a2c79d4e6c4` | React or Next.js performance work | no licence file: install and link only, copy nothing |
| [stripe/ai](https://github.com/stripe/ai): `stripe-best-practices` | `2f0d00c931e7` | Stripe payments | the account, live mode and prices are the owner's |
| [resend/resend-skills](https://github.com/resend/resend-skills): `resend`, `react-email` | `0b003d3c4c7d` | sending e-mail with Resend | same |
| [cloudflare/skills](https://github.com/cloudflare/skills): `workers-best-practices`, `wrangler` | `5108325eccea` | Cloudflare Workers | |
| [expo/skills](https://github.com/expo/skills): `expo-native-ui`, `expo-router`, `eas-app-stores` | `dfdebcc6c4c1` | Expo apps, store release | the release skill installs its tool globally |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills): `gsap-react`, `gsap-scrolltrigger` | `aed9cfd32777` | scroll storytelling on marketing pages | never on dashboards or forms |
| [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill): `security-audit` | `c1c8a8c14710` | a full audit before launch, or after sign-in, payment or personal data changes | |
| [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills): `web-quality-audit` | `afa8da942115` | measuring speed, accessibility and search basics before launch | record the measured numbers |
| [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill): `logo-design` | `9e92d677c1c4`, 16 December | a product without a mark or app icon | its library holds other companies' trademarks: look, never copy |
| [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx): `pixelfx` | `5294518ce7c7`, 16 December | pixel-art effects for games | ignore its publishing section and remote install script |

## Adding one

1. Propose it when a real need appears, in plain words: what it does here, what changes for the owner, what it costs. Do not repeat a refused proposal (`.work/DECISIONS.md`).
2. Check the source, licence and recent activity, and read every file. Refuse a skill that hides actions, skips confirmations, disables checks, reads secrets, runs remote code, sends usage data without asking, or overrides the owner.
3. After the yes, install the single skill at the checked commit: `npx skills add <owner>/<repo>@<full commit> --skill <name> -a <agent> -y`. Use `-g` when several projects need it, so there is one copy. Look up a short commit's full form first.
4. Write one line in `AGENTS.md`, "Skills": what it is for here and which project rule wins over it. Record name, source, commit and date in `state.json`.
5. An update is a new review of the difference and a new yes. Propose removing what the project stopped using, together with its lines.
