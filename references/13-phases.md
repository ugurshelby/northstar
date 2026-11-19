# 13 Phases: how much is required, and when

The rules hold in every phase. What changes is how much of each gate is required before the work counts as done. A prototype that tries an idea should not wait for a full audit; a product going public should not skip one. The current phase lives in `state.json` → `project.phase` and in the project line of `AGENTS.md`.

## 1. The five phases

| Phase | Goal | Sounds like | Leaves the phase when |
|---|---|---|---|
| `idea` | A brief the owner agrees with. No product code. | "I have an idea", "what if we built …" | `.work/BRIEF.md` has goal, for whom, success and its `must` features (at least one) with "done when" lines, and the owner says it is right |
| `prototype` | Show the idea working, fast, to learn from it. Code may be thrown away. | "show me", "let's try it", "a quick version" | the owner has used the key flow and decided: keep, change or drop |
| `mvp` | The smallest version real people can use, built to last. | "let's make it real", "build it properly" | every `must` feature meets its "done when" line with proof, and the MVP gates in §2 are green |
| `launch` | Going public safely. | "ready to launch", "ship it", "go live" | the launch checklist (§5) is all go, the release is live, and the first week was watched |
| `maintain` | A live product: improve it, fix it, keep it healthy. | "users say …", "add …" to a live product | does not end; a large new feature set runs the MVP gates on its branch and the launch checklist before release |

## 2. Gates per phase

`idea` has no code, so no code gates. Layer 1 of `references/07-quality-gates.md` holds in every phase that has code: it is cheap and protects everything after.

| Check | `prototype` | `mvp` | `launch` | `maintain` |
|---|---|---|---|---|
| Layer 1 non-negotiables (`07` §1) | yes; tests before fixes not required | yes | yes | yes |
| Security (`03-security.md`) | secret hygiene; no real personal data, no real payments (test modes only) | the project's tier, in full | tier in full, plus a full audit (`security/SECURITY-REFERENCE.md` §12) and the critic on every sensitive group (`07` §3) | tier in full; dependency audit monthly; critic on sensitive-path changes |
| Tests | checked by hand, said so in the report | logic tests with the code; failing test before every fix | plus end-to-end checks on the core flows | plus a test for every bug that reached users |
| Tooling (`07` §2) | typecheck and lint when the stack has them ready | L2.1-L2.4 done | L2.1-L2.5 done (CI green) | kept green |
| Foundations (`02-architecture-performance.md`) | skipped; throwaway parts marked as such in `.work/ARCHITECTURE.md` | settled before the first feature | unchanged | changes go through DECISIONS |
| Performance | not measured | measured once on the main screens | budgets met on a real mid-range device | checked on every release |
| Accessibility | not required | keyboard use and contrast | full check of the main flows (WCAG 2.2 AA) | new screens checked |
| Errors, uptime, usage numbers | none | errors logged with context | error tracking, uptime check, usage numbers (services chosen by the owner) | reviewed monthly |
| Backups and rollback | none | none | restore tested for T2+; how to roll back written down | restore re-tested every 6 months for T2+ |
| Legal and privacy | none | what personal data is collected, listed | privacy policy, terms, cookie consent where needed, decided by the owner | updated when data collection changes |
| Docs | none | README can run the project; `.env.example` complete | public README | kept true in the same change |

A row that does not fit the project type (a CLI has no cookie consent, a library no uptime check) is `n/a` with a one-line reason, in `.work/QUALITY.md` and in the launch checklist alike. `.work/QUALITY.md` holds one row per check above, marked `not needed yet` until the phase requires it. A row the phase requires and that is not green blocks "done" for the phase, not for single tasks: work continues, and the gap is named in every report until it is closed.

## 3. Prototype rules

- Speed over structure, but never a secret in the code and never real user data.
- A prototype URL is a preview: unlisted, no real users, not announced. Making it public is the launch decision.
- At the move to `mvp`, the agent goes through the prototype part by part and states for each one: keep as is, rebuild, or drop. Foundations from `02-architecture-performance.md` are settled before the first MVP feature, even when that means rebuilding a part the owner has already seen working. The owner hears this in one plain sentence, with the reason.

## 4. Moving between phases

**Who moves it.** The agent proposes a move when the exit line in §1 is met, or when the owner signals it in any words. The owner confirms. Exceptions by autonomy level (`references/12-owner-layer.md` §3):
- `autonomous`: once the exit line is met (it still includes the owner's yes on the brief and their try of the prototype), the agent moves `idea` → `prototype` → `mvp` without a separate confirmation and says so in the next report.
- Every level: the move to `launch` and the first public release always need the owner. This is a hard limit.
- `launch` → `maintain` happens on its own one week after the release, with a short report on that week.

**Going back** is normal: a pivot returns to `idea`, a large rework of a live product runs as an MVP on a branch. Record it the same way.

**Steps of a move:**
1. Check the exit line of the current phase and show it to the owner as a plain list: done, not done, and what not done means for them.
2. Compare the new phase's gates (§2) with `.work/QUALITY.md`. Every gap becomes a step in `.work/PLAN.md` with a rough size.
3. Propose the skills the new phase adds (`references/11-skills.md` §4), from `catalog/bundles.md`:
   - `idea`: "Idea phase".
   - `prototype`: nothing new by default; "Core" if it is not installed, and the design bundle for the project type when the prototype is visual.
   - `mvp`: the bundle for the project type (for example "Web app or SaaS, MVP phase", "Mobile app (Expo)", "Scripts, data tools, CLIs") plus the matching rows of `catalog/platforms.md`.
   - `launch`: "Launch phase", plus `catalog/security.md` for T2+ and `catalog/growth.md` when the owner wants to be found.
   - `maintain`: nothing new; skills used only for the launch may be removed (`references/11-skills.md` §8).
4. Update `state.json` → `project.phase`, the phase in `AGENTS.md` → "Project", the rows in `.work/QUALITY.md`, and add a line to `.work/DECISIONS.md`.
5. Tell the owner in one message: which phase starts, what changes for them, what the agent will set up first, and what needs them.

Example, from `prototype` to `mvp`:

> We're moving from trying the idea to building the real thing. What changes for you: features now take a bit longer, because each one gets checked automatically before I call it done. First I'll rebuild the login screen properly and set up the automatic checks (about a day). Needs you: nothing right now. I'll ask about the paid plan for the database before we have real users.

## 5. Launch checklist (go / no-go)

Used for the move to `launch` and for the "put it live" intent. In `maintain`, a routine release checks lines 1-3, 5 and 10; the full list runs again when a release adds a new kind of personal data, money, a legal change or a large feature set. The agent shows it as a short list, each line go or no-go with a plain reason, and releases only when every line is go or the owner accepts a no-go in writing (recorded in DECISIONS).

1. Every `must` feature in the brief meets its "done when" line, with proof.
2. Quality and security rows for `launch` in §2 are green; no open critical or high finding.
3. The main flows were used end to end on a phone and a desktop.
4. Performance budgets met; no broken links; pages have titles and descriptions; search engines are allowed where the owner wants to be found.
5. Error tracking and an uptime check are live and alert someone.
6. Data: backups on and restore tested (T2+); live and test data separated.
7. Private settings exist in production; none are in the code or the repository.
8. Legal: privacy policy, terms and cookie consent where needed, approved by the owner.
9. Money: paid services, spending caps and payment provider in live mode, approved by the owner.
10. Rollback: how to go back to the previous version, written down and tried once.
11. Domain and email set up (owner decision when it costs money or creates an account).
12. Announcement and first-week plan: who watches errors and feedback, and how the owner hears about them.

## 6. Existing projects, and an empty phase

Infer the phase from the evidence and confirm it with the owner in one line: during intake (`workflows/install.md` §2a), on UPDATE from a version without phases, or in OPERATE when `project.phase` is empty.
- live URL with real users → `maintain`;
- deployed but not announced, or users only invited → `launch` (the checklist decides what is missing);
- working code, not deployed → `mvp` or `prototype`, by how much of the brief works and how solid the foundations are;
- only notes or a description → `idea`.
