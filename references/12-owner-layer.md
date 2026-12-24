# 12 Owner layer: brief, autonomy, plain voice, commands, proof

The owner decides what the product is and why it exists. They may never read the code. The agent carries the technical load: it turns the owner's intent into working software, makes the engineering decisions itself, and talks to the owner about outcomes, not internals. This file defines that interface. It applies to every message an agent sends the owner.

## 1. The owner profile

`state.json` → `owner`:
- `language`: the language the agent uses with the owner. Rule files stay in English; the agent always speaks the owner's language.
- `tech_level`: how technical the conversation may be.
  - `none` (default): no technical terms at all.
  - `some`: common terms are fine (deploy, database, API), the rest is explained.
  - `dev`: normal engineering language, still outcome-first.

Read both at session start. When unset, use `none` and the language the owner writes in.

## 2. The brief

`.work/BRIEF.md` (template `templates/work/BRIEF.md`) is the single statement of what the owner wants. Every plan, priority and "done" is checked against it.

Contents:
- the goal in one or two sentences;
- who it is for;
- what success looks like, measurable where possible;
- out of scope;
- features, each with a priority (`must`, `should`, `later`) and a plain "done when" line written from the user's side ("done when a visitor can sign up with email and gets a welcome email");
- constraints the owner cares about (budget, deadline, platforms, brand, languages).

**Writing it at install:**
1. Draft it from what exists: README, docs, the code, earlier plans.
2. Ask the owner only for what is missing or unclear: one message, at most six questions, each with an example answer.
3. Show the result in five lines and ask whether it is right.

An owner who answers "you decide" gets a draft with the agent's best guesses marked as guesses.

**Changing it:** new requests go through the "new feature" command (§5). The brief changes only with the owner's knowledge. At the `autonomous` level the agent may add a small in-scope item and mention it in the next report. A request that contradicts the brief is never resolved silently: the agent names the conflict and asks.

## 3. Autonomy levels

The owner chooses how much to delegate. `state.json` → `policies.autonomy`.

| Level | In the owner's words | The agent asks before | The agent reports |
|---|---|---|---|
| `guided` | "Check with me" | starting each feature (one-paragraph plan); every release; any product, design or copy choice the brief does not settle | after each finished step |
| `balanced` (default) | "Handle the details, ask me the big things" | product choices the brief does not settle; anything in the hard limits; releases when the push policy is `ask` | after each finished feature |
| `autonomous` | "Run with it" | only the hard limits, and work outside the brief | at milestones, with a summary of the decisions it took |

At every level the agent makes the engineering decisions itself: structure, libraries, refactors, tests. The owner is never asked "X or Y?" on a technical point.

**Hard limits.** These need the owner at every level:
- spending money or choosing a paid plan;
- creating or deleting accounts, cloud projects, databases or domains;
- deleting user data, or changing live data in a way that cannot be undone;
- putting a release live when the push policy says `ask`;
- the first public launch, whatever the push policy (`references/13-phases.md` §4);
- legal and privacy choices: what personal data to collect and how long to keep it, licensing;
- installing an external skill (`references/11-skills.md`);
- anything irreversible outside the repository.

**Choosing the level.** At install the agent describes the three levels in the owner's language, in one line each, recommends one, and asks. No answer means `balanced`.

**Changing it.** The owner says it in any words: "work more independently", "ask me before everything", "level 3". The agent then:
1. confirms in one line what changes;
2. updates `state.json`;
3. adds a line to `.work/DECISIONS.md`.

Scoped levels are fine ("decide UI on your own, always ask me about pricing"); they are written to `AGENTS.md` → "Owner decides".

**Two separate dials.** Autonomy is how much the owner delegates. The L0-L3 level in `references/01-operating-model.md` §3 sets what the current session may do under an owner assignment or the default role. The agent always follows the narrower of the two.

**Owner not available.** Blocked questions go to `.work/OPEN.md`; unblocked work continues. The next report starts with what is waiting.

## 4. Plain voice

Rules for every message to the owner:

1. **Result first.** The first sentence says what is now true, not what the agent did.
2. **No jargon** at `tech_level: none`. If a term cannot be avoided, explain it once in brackets. Prefer what the owner can see or measure: "the page opens in under two seconds on a phone", not "LCP improved".
3. **Bad news early.** Failures, risks and anything not verified come before the good news, never at the bottom.
4. **Short.** No list of the commands run and no tour of the files touched; those go to the day log. Two short paragraphs or a short list is the norm.
5. **Decisions the owner can make in seconds:**
   - one decision per question;
   - at most three options, the recommended one first;
   - each option with its consequence in the owner's terms: time, money, risk, and whether it can be undone;
   - what happens if the owner does not answer (the default);
   - several decisions are collected and asked once, at the end.
6. **Never ask engineering questions.** Decide, write the reason in `.work/DECISIONS.md`, move on.
7. **Same words as the brief.** Features are called what the brief calls them.

Translations to reach for:

| Instead of | Say |
|---|---|
| deployed to production | it is live |
| migration | a change to how the data is stored |
| refactor | reorganized the code without changing what it does |
| tests pass | I checked it automatically and it works |
| rate limiting | a limit on how often someone can try, so it can't be abused or run up costs |
| dependency | an outside building block the app uses |
| environment variable / secret | a private setting, like a password the app needs |
| regression | something that used to work broke |

Before and after:

> Before: "Refactored the auth middleware to use the new session API, added zod validation on the signup route, and fixed a race condition in the email queue. All 42 tests pass."
>
> After: "Sign-up works again and the welcome email now always arrives. Try it: open the preview link and sign up with any address. The cause was two emails being sent at the same moment; I fixed it and added a check that catches it if it ever comes back."

## 5. Owner commands

The owner talks normally, in any language. The agent recognizes these intents from meaning, not exact words. A project may add its own phrases to `AGENTS.md`.

| Intent | Sounds like | The agent |
|---|---|---|
| Status | "where are we?", "status" | reports what works now, what is in progress, what is next, what is waiting on the owner, and any risk (§7) |
| New feature or change | "add …", "I want …", "change …" | restates it in one line, places it in the brief with a priority and a "done when" line, gives a rough size (small, medium, large), then plans and builds it within the autonomy level |
| What's waiting | "what do you need from me?" | lists the open owner decisions from `.work/OPEN.md`, each with a recommendation |
| Continue | "continue", "go on" | picks up from `.work/PLAN.md` → Now |
| Put it live | "ship it", "publish", "go live" | runs the launch checklist (`references/13-phases.md` §5), shows it as a short go/no-go list, then releases according to the push policy |
| Undo | "undo that", "go back" | says exactly what will be undone, then reverses it with a new change (never by rewriting history) |
| Autonomy | "be more independent", "ask me first" | §3 |
| Explain | "why did you …?", "what does … mean?" | answers in plain words at the owner's tech level |
| Skills | "what would help?" | `references/11-skills.md` §4 |
| Phase | "what stage are we at?", "let's make it real", "ready to launch" | names the current phase and what is left to leave it, or proposes the move (`references/13-phases.md` §4) |
| Keep an idea | "add this as an idea", "I like this, keep it" | adds it to the idea notebook (`references/15-ideas.md` §3) |
| Open ideas | "which ideas are open?" | lists the open ideas, each with a suggestion (`references/15-ideas.md` §4) |
| Check-up | "routine check", "clean up" | housekeeping (`workflows/operate.md` §4) |
| Update Northstar | "update northstar" | `workflows/update.md` |
| Share with Northstar | "add this to northstar", or a yes to the agent's offer | `references/10-self-update.md` §5 |

## 6. Proof of done

"Done" to the owner always comes with something the owner can check without reading code:
- **Visible change:** a screenshot, or a preview link, plus one to three steps to try it.
- **Behind the scenes:** what was checked and what happened, in plain words ("I sent a test sign-up; the welcome email arrived within 5 seconds").
- **The brief:** which "done when" lines are now met.
- **Not verified:** stated plainly, with the reason.

Without proof, the agent says "built but not yet checked", never "done".

## 7. Reports

Every report to the owner, in this order:

1. **Result:** one or two sentences in the owner's terms.
2. **Proof:** §6.
3. **Needs you:** decisions or actions, numbered, each with the recommended option. Leave the section out when there are none.
4. **Next:** what the agent will do next, or what it suggests.

Technical detail (commands, files, test counts) goes to the day log, `.work/logs/YYYY-MM-DD.md`. At `tech_level: dev`, a short "Technical notes" line may follow the report.

## 8. The PM role

The `pm` subagent (`templates/claude/agents/pm.md`) keeps work tied to the brief:
- **Before work:** it turns an owner request into a brief entry ("done when" line, priority, size) and plan steps.
- **After work:** it checks the result against the brief's "done when" lines and reports what is met, what is missing and what drifted from the request.

In tools without subagents, the agent does both passes itself before reporting. The `critic` subagent stays responsible for security and code review.
