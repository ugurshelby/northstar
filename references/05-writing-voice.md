# 05 Writing voice: public docs and code comments

Public text (README, `docs/`, code comments, commit messages, PR descriptions) should read as if the engineer who built the thing wrote it for a colleague. Kitchen files (`AGENTS.md`, `.work/`) can stay terse and imperative; nobody outside reads them.

## 1. README and public docs

Write:
- What the project is, in one or two plain sentences. Then what it does, concretely.
- How to run it: prerequisites, the exact commands that work today, env names from `.env.example`.
- How it is put together, briefly, if that helps someone change it.
- Known limits and what is not done yet, stated flatly.
- Short paragraphs. Headings only where a reader would look for them. Lists when the content is a list.

Avoid the patterns that make text read as generated:
- words like seamless, robust, leverage, empower, cutting-edge, game-changing, delve, elevate, unlock, comprehensive solution, next-level, harness;
- openers like "In today's fast-paced world", "Whether you're X or Y", "This project aims to";
- emoji headings, rocket and sparkle icons, a bold phrase in every line, rows of badges with no purpose;
- triplets of adjectives, a "Features" list where each line starts with an emoji and a bold word;
- closing summaries that repeat the page, cheerful sign-offs, "Happy coding!";
- claims nobody measured ("blazing fast", "highly scalable");
- abstract metaphor nouns where a concrete word exists (substrate, vector, nexus, paradigm, flywheel, north star, scaffolding);
- "not just X, but Y", "serves as" or "stands as" instead of "is", and "from X to Y" when X and Y sit on no real scale;
- more than one hedge in a sentence ("may potentially help to");
- vague attributions ("experts agree"): name the source or cut the sentence;
- a sentence that could appear unchanged in another project's docs.

Prefer numbers and specifics over adjectives: "loads the season archive in one request" beats "efficient data loading".

Language: `state.json` → `languages.readme`. A second-language README is a separate file (`README.en.md`, `README.tr.md`), not a mixed page.

## 2. Code comments

Purpose: when something breaks or needs a change, a reader finds the right place fast. Comments describe; they never change behavior.

Where:
- **Top of a module**: one or two lines on what the file is for, when the name does not make it obvious.
- **Each non-trivial function or component**: a short sentence on what it does and anything surprising about inputs, outputs or side effects.
- **Key logical sections inside long functions**: one line that names the step ("// Check the cache first, fall back to the source").
- **Why, not what**, for workarounds, magic numbers, ordering constraints and security-relevant choices.

Voice: natural developer phrasing in the project's comment language (`state.json` → `languages.comments`).

```ts
// Fetches the season calendar in one call; outside race week it comes from the cache.
export async function getSeasonCalendar(year: number) { ... }

// If Redis does not answer, fall back to the in-memory counter and log it:
// the quota check must stay on, it just gets less precise.
```
```py
# Splits the export into 5 MB chunks so the upload never hits the API body limit.
def chunk_export(path: Path) -> Iterator[bytes]: ...
```

Do not:
- narrate the obvious (`// increment i`), restate types, or comment every line;
- leave commented-out code, change logs inside comments ("fixed on 03.11", "updated by"), or `TODO` without a reason and an owner-visible plan item;
- mention agents, models, prompts, plans or the owner in comments;
- write comments in a different language from the rest of the file.

When code changes, update or delete the comment above it in the same change. A wrong comment is worse than none.

## 3. Product copy

UI text follows the project's design skill and copy language. Short, concrete, about the user's result, no engine jargon on the surface.

For style-guided long-form copy, provide a short sample in the target language, the intended audience and a fact sheet. Check natural phrasing, voice and structure separately from factual accuracy. Verify direct quotations and factual claims against the supplied sources. When choosing a model for multilingual writing, evaluate a sample in each language.
