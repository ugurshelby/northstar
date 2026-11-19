# 02 Architecture and performance

Goal: the project never needs a structural rewrite because of a decision made on day one. That does not mean building for a scale you do not have. It means getting the few expensive-to-change decisions right early and leaving clean seams for the rest. This applies from the MVP phase on; a prototype may skip it and marks its throwaway parts (`references/13-phases.md` §3).

## 1. At install: write the architecture down

L3 fills `.work/ARCHITECTURE.md` (one page): components, data flow, boundaries and contracts, key decisions with a link to `.work/DECISIONS.md`. Then read the matching stack profile in `stacks/` and copy its project-relevant rules into `AGENTS.md` → "Project rules". Delete the stack files the project does not use from the project copy of this skill.

## 2. Decide on day one (expensive to retrofit)

- **Module boundaries and dependency direction.** UI → application/domain → data/infra, never backwards. One concern per module. Server-only code stays out of client bundles by construction (for example `server-only` imports, separate directories).
- **Data model basics.** ID strategy (UUID v4/v7 or DB identity; never sequential IDs exposed when enumeration matters), ownership column (`user_id` / `tenant_id`) on every row that belongs to someone, timestamps in UTC (`timestamptz`), money as integer minor units, soft-delete only when there is a real need.
- **Migrations as code** from the first table. No manual schema edits on a live database.
- **Access control model.** Who can read and write what, enforced on the server or by row-level security, not by the UI hiding buttons.
- **Config and env.** One validated env module, read once, failing at boot when a required value is missing (`07-quality-gates.md` §2.3).
- **Error and logging conventions.** Typed errors or result objects at boundaries, one logging helper, no personal data in logs.
- **Boundary validation.** Every input (request, params, env, storage reads, third-party responses) parsed with a schema before use.
- **Pagination and limits** on every list endpoint and query from the start. Unbounded queries are the most common reason a working app falls over at the first real dataset.
- **Internationalization** if more than one language is planned: strings out of components from day one.
- **Accessibility baseline**: semantic HTML, focus states, contrast, reduced motion.
- **CI gates**: typecheck, lint, tests, build on every push.

## 3. Defer until measured (cheap to add later)

Caching layers beyond framework defaults, queues and workers, microservices, read replicas, feature-flag platforms, CDN fine-tuning, custom state libraries, abstraction layers with a single implementation. Add them when a measurement or a second concrete use case asks for them, and log the trigger in DECISIONS.

Rule of thumb: build seams, not systems. A function boundary or a small interface costs nothing and makes the later move easy; a framework for a problem you do not have costs every day.

## 4. Performance rules

Data and server:
- Select only the columns the caller needs. No `select *` on tables with personal or large fields.
- An index for every query path that filters or sorts on a large table; check the plan when a query is new.
- No N+1: batch, join, or load in one round trip.
- Every external call has a timeout, a bounded retry with backoff, and a fallback or explicit error.
- Long work (imports, AI calls, image processing, emails) goes to background jobs or streams progress; request handlers stay short.
- Jobs are idempotent and safe to re-run.
- Cache only with an explicit invalidation rule written next to the cache.

Frontend:
- **Platform first.** Before adding a JS library or hand-written DOM logic, check whether HTML and CSS already cover it: `<dialog>` for modals, `<details>` for disclosure, native form validation, container queries, `:has()`, CSS nesting, `scroll-snap`, `position: sticky`. Native elements bring keyboard, focus and screen-reader behavior for free; a hand-built replacement must match all of it.
- **Baseline status decides how to use a feature.** Baseline Widely Available: use freely. Newly Available or limited (for example `popover`, view transitions, anchor positioning, scroll-driven animations at the time of writing): only as progressive enhancement with a working fallback. Check the current status on MDN's Baseline badge or webstatus.dev, not from memory.
- Budgets (adjust per project in `AGENTS.md`): LCP < 2.5 s, INP < 200 ms, CLS < 0.1 on a mid-range phone; per-route JS kept small; no main-thread task over 50 ms during interaction.
- Images sized and in modern formats, lazy below the fold, explicit dimensions.
- Fonts subset, `font-display: swap`, at most two families.
- Animate only `transform` and `opacity`; respect `prefers-reduced-motion`.
- Long lists virtualized; heavy components loaded on demand.
- Memoize after measuring, not by reflex.

Measure before and after any performance change and log the numbers. A claimed improvement without a measurement is not an improvement.

## 5. Code shape

- Split a file when it holds more than one responsibility or grows past roughly 400 lines.
- Prefer plain functions and data over classes and inheritance unless the framework expects them.
- Reuse existing helpers before writing a new one; search first.
- Change coherence: before editing a function, type, route or schema, find its callers, callees and tests and update them in the same change. No half-migrated patterns.
- No `any`, `ts-ignore` or lint disables as a way to get green. Fix the cause or write a one-line justification.

## 6. LLM features: design for cost

A model call is the most expensive line in most apps. Pick the cheapest design that passes, then measure. Abuse limits (spend caps, `max_tokens`, rate limits, agent loop caps) are in `security/SECURITY-REFERENCE.md` §8; this section is about the normal path.

- **Deterministic first.** Rules, regex, lookups and database queries before a model call. Cache identical requests by input hash, with an explicit invalidation rule.
- **Smallest model that passes.** Choose per task against a small eval set of real examples, not by reputation. Route: a small model for classify, extract, tag and route; a large one only for open-ended generation or hard reasoning. Model ids live in one config module, never inline.
- **Fixed-choice tasks return the label only.** For classification, routing or yes/no, constrain the output to an enum (structured output or a tool schema) with a low `max_tokens`. No "explain your reasoning" unless the explanation is shown or stored. Where the provider exposes token probabilities, a one-token answer plus its probability gives a confidence score at no extra generation cost.
- **Prompt caching.** Stable content first (system prompt, tool definitions, examples), variable input last, so the provider can cache the prefix.
- **Batch non-interactive work** through the provider's batch API when latency does not matter.
- **Log every call:** model, input and output tokens, latency, cost, outcome. Store input and output pairs only as the security profile allows (no personal data without a decided purpose and retention). They become the eval set, and later the training set if volume ever justifies moving a task to a fine-tuned small model. Make that move only when a measurement shows it pays, and log the numbers in DECISIONS.
