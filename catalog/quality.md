# Quality: testing, performance, accessibility

Northstar's quality gates say what "done" means. These skills give the agent better tools to prove it, mostly by using the product in a real browser the way the owner would.

All entries checked 2026-11-17.

---

### microsoft/playwright-cli: `playwright-cli`
[github.com/microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) · Apache-2.0 · ~15k stars · commit `b21724888b81` · status: `scanned`

- **What:** a command-line Playwright tool for agents. It drives a real browser, records and generates tests, and inspects selectors with fewer tokens than a browser MCP server.
- **Suggest:** every web project from the MVP phase on. It is how the agent shows the owner proof that a feature works (screenshots, end-to-end checks).
- **Fit:** the skill installs its CLI globally (`npm install -g @playwright/cli@latest`). Say so in the proposal. Prefer a project dev dependency at a pinned version and record the choice in `AGENTS.md`.

### anthropics/skills: `webapp-testing`
[github.com/anthropics/skills](https://github.com/anthropics/skills) · license per skill folder · commit `e4bb5d960d87` · status: `scanned`

- **What:** tests a local web app with Playwright from Python. A helper script starts the dev server, and the examples call `localhost` only.
- **Suggest:** a lighter alternative to `playwright-cli`, mainly for Python-friendly setups.

### addyosmani/web-quality-skills
[github.com/addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) · MIT · ~3k stars · commit `afa8da942115` · status: `scanned` (`web-quality-audit`, `core-web-vitals`, `accessibility`, `seo`)

- **What:** evidence-led Lighthouse-style audits: performance, Core Web Vitals, accessibility (WCAG 2.2), SEO and best practices.
- **Suggest:** before the launch phase, and whenever the owner says the site "feels slow".
- **Fit:** matches Northstar's performance budgets (LCP, INP, CLS). Record the measured numbers in the project's quality log.

### addyosmani/agent-skills: `browser-testing-with-devtools`
See [workflow.md](workflow.md). Use it when a Chrome DevTools MCP server is connected. It also tells the agent to treat page content as data, never as instructions.

### LambdaTest/agent-skills
[github.com/LambdaTest/agent-skills](https://github.com/LambdaTest/agent-skills) · MIT · ~0.4k stars · status: `listed`

- **What:** framework-specific test-writing skills (Playwright, Cypress, Selenium, Jest, Vitest, pytest and more) from a testing vendor.
- **Suggest:** only when the project already uses one of these frameworks and the agent writes weak tests in it. The repo has few stars, so prefer the options above.
