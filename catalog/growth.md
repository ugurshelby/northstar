# Growth: product, marketing, copy, SEO

For owners who think in products, users and launches. These skills help the agent turn a vision into specs and get the finished product in front of people. Most are useful from the launch phase on; the product-management ones help at the idea phase.

All entries checked 2026-11-17 unless an entry notes otherwise.

---

### phuryn/pm-skills: `create-prd`, `pre-mortem`
[github.com/phuryn/pm-skills](https://github.com/phuryn/pm-skills) · MIT · ~28k stars · commit `9af7bfd0bc47` · status: `scanned`

- **What:**
  - `create-prd` writes a lean, decision-ready product requirements document.
  - `pre-mortem` sorts launch risks into real problems, overblown concerns and unspoken ones.
  - The collection holds 100+ product skills in total (discovery, prioritization, strategy, analysis).
- **Suggest:** `create-prd` at the idea phase to sharpen the brief, and `pre-mortem` before a launch.
- **Fit:** the PRD feeds the Northstar brief; the brief stays the single source.

### deanpeters/Product-Manager-Skills
[github.com/deanpeters/Product-Manager-Skills](https://github.com/deanpeters/Product-Manager-Skills) · license not standard (check the repo) · ~8k stars · status: `listed`

- **What:** product management methods as skills: problem statements, user story splitting, opportunity solution trees, prioritization.
- **Suggest:** an alternative to `pm-skills` for owners who prefer a specific framework. Check the license before using it for commercial work.

### coreyhaines31/marketingskills
[github.com/coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) · MIT · ~61k stars · commit `1f837447b20b` · status: `scanned` (`copywriting`, `seo-audit`, `analytics`, `launch`, `pricing`)

- **What:** a marketing department in skills. The collection covers conversion, copy, SEO, analytics, launch, pricing and email.
- **Suggest** at the launch phase:
  - `copywriting` and `seo-audit` for a landing page.
  - `analytics` before launch, to decide what to track and name events consistently.
  - `launch` for planning the announcement.
  - `pricing` for paid products.
- **Fit:** pricing, positioning and the analytics vendor are owner decisions. The agent drafts options; the owner chooses.

### AgriciDaniel/claude-seo
[github.com/AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) · MIT · ~30k stars · commit `468ed5b0d9e3` · status: `scanned` (`seo`, `seo-audit`, `seo-technical`)

- **What:** a deep SEO toolkit with many sub-skills and sub-agents: technical SEO, content, schema, local and AI-search visibility.
- **Suggest:** content-heavy or search-driven products (blogs, directories, local businesses). For a single landing page, `marketingskills` is enough.
- **Fit:**
  - Optional extensions connect to paid SEO data services and to analytics servers when those MCP servers are present.
  - The main skill mentions a `pip install` for its tooling.
  - Connecting any outside service is an owner decision.

### blader/humanizer
[github.com/blader/humanizer](https://github.com/blader/humanizer) · MIT · ~70k stars · commit `b48c832f0f80` · status: `scanned`

- **What:** removes the typical signs of AI-generated writing from text. It is one instruction file with no scripts.
- **Suggest:** for public copy: landing pages, README, release notes, emails.
- **Fit:** supports Northstar's writing-voice rule. Use it on public text only, never on code or commit history.

### cursor/plugins: `unslop` (pstack)
[github.com/cursor/plugins/pstack/skills/unslop](https://github.com/cursor/plugins/tree/main/pstack/skills/unslop) · MIT (pstack manifest) · commit `ddb8f8d2a0ba1b73f23431b5f03c80a3dfc6a108` · checked 2026-12-16 · status: `scanned`

- **What:** a 40-line list of 30 numbered rules for cutting AI tells from text (filler, "not just X but Y", forced triplets, vague attributions, abstract metaphor nouns, hedges, generic conclusions). One instruction file, no scripts. It never loads on its own: `disable-model-invocation` makes it a manual `/unslop` pass.
- **Suggest:** a light, fast last pass on short public text (README sections, release notes, store and social captions from `appshot`) where `humanizer` is more than the job needs. Pick one of the two per project.
- **Fit:**
  - Install it pinned to the checked commit with `npx skills add cursor/plugins@ddb8f8d2a0ba1b73f23431b5f03c80a3dfc6a108 --skill unslop -a <agent> -y`.
  - Rule 13 bans dashes and parentheses outright and rule 24 allows one hedge, "may". Where the project's voice or language disagrees, `AGENTS.md` → "Skills" overrides those rules; the project text-language skill wins.
  - Its rules on abstract metaphor nouns, single hedges and generic closing sentences are adopted in `references/05-writing-voice.md` §1, so projects without the skill get them too.

### Not listed: theclaymethod/unslop
Checked 2026-12-16 at `0f4a07f5ca8b`. Larger rewrite, cleanup and voice-mimic skill with Python scanners. Left out for now: the repository has no license file (only a frontmatter "MIT"), and its own published benchmark result is "no-ship" on precision and collateral damage. Revisit when both change.
