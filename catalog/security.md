# Security: audits and analysis

Northstar's own security reference (tiers T0-T3, rule IDs, checklist) stays the baseline. These skills add deeper audits for projects at tier T2 or above, or before a public launch.

All entries checked 2026-11-17.

---

### cloudflare/security-audit-skill: `security-audit`
[github.com/cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) · MIT · ~75k stars · commit `c1c8a8c14710` · status: `scanned`

- **What:** a multi-phase security review for codebases, APIs and services. Each finding is verified on its own before it is reported, and the output is machine-readable. The skill is reference documents only, with no scripts.
- **Suggest:** before the launch phase, and after any change to auth, payments or personal data on a T2+ project.
- **Fit:** pairs with Northstar's critic review. Record its findings in the project's security audit log, by Northstar rule ID where one matches.

### getsentry/skills: `security-review`, `find-bugs`, `skill-scanner`
[github.com/getsentry/skills](https://github.com/getsentry/skills) · Apache-2.0 · ~1k stars · commit `a582c51ee29d`

These are the Sentry engineering team's own development skills. They are not Sentry SDK setup.

- **What:**
  - `security-review` is a vulnerability review backed by reference files.
  - `find-bugs` looks for bugs and security issues in the current branch's changes.
  - `skill-scanner` checks other agent skills for prompt injection, malicious scripts, excessive permissions and secret exposure.
- **Suggest:** `find-bugs` as a pre-merge check on any project, and `security-review` on T2+ projects. `skill-scanner` is for whoever reviews new skills (`references/11-skills.md` §7).
- **Status:** `security-review` and `find-bugs` are `scanned`. `skill-scanner` is `listed`: its Python scanner script (run with `uv`) has not been scanned yet.

### trailofbits/skills: `sharp-edges`, `semgrep`
[github.com/trailofbits/skills](https://github.com/trailofbits/skills) · CC-BY-SA-4.0 · ~8k stars · commit `149d7b21f406`

- **What:** security research skills from an audit firm.
  - `sharp-edges` finds error-prone APIs, dangerous configurations and footgun designs.
  - `semgrep` runs static analysis with Semgrep. It tells the agent to always pass `--metrics=off`, because Semgrep sends telemetry by default.
  - The collection also covers CodeQL, fuzzing, constant-time analysis and smart contracts.
- **Suggest:** `sharp-edges` when designing APIs or config on T2+ projects; `semgrep` for a static-analysis pass before launch.
- **Status:** `sharp-edges` is `scanned`. `semgrep` is `listed`: its three helper scripts have not been scanned yet.
- **Fit:** share-alike license. Install from the source; never copy its text into Northstar.

### openai/skills: `security-threat-model`, `security-best-practices`
[github.com/openai/skills](https://github.com/openai/skills) · no license file at the root · ~29k stars · status: `listed`

- **What:** threat modeling and security best-practice checks, written for Codex in the shared SKILL.md format.
- **Suggest:** a threat model at the start of a T3 project (payments, health or other sensitive personal data).
