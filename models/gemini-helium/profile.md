# Gemini Helium — model profile

Identities: **Gemini Helium**, **gemini-helium**. Released 18 December 2026 as the successor to Gemini 4 Hydrogen, at the same token price. [Session rules](rules.md)

## Where it fits

A fast, cheap implementer for bounded work that somebody else reviews. It is weaker than its terminal score suggests once a job depends on understanding a repository.

## Dated evidence

| Read | Source | Observation |
|---|---|---|
| 2026-12-24 | [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard) | 60.6 at xhigh with Antigravity CLI; Neon 61.2, Hydrogen 56.4 |
| 2026-12-24 | [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | xhigh 50.1, high 46.9, medium 33.8, low 13.8. Hydrogen xhigh 52.3 |
| 2026-12-24 | [Artificial Analysis article](https://artificialanalysis.ai/articles/gemini-helium) | Hallucination rate 18% at xhigh against 8% for Hydrogen, and 30% at low. The same test gives Claude Opus 5.5 50% and GPT-6.2 Sol 55%, so the drop is against its predecessor, not the field |
| 2026-12-24 | [Paired test on ten real issues](https://antonshubin.com/blog/gemini-helium-vs-hydrogen) | Preferred over Hydrogen 15 votes to 5 and 37% faster at medium, but lost both security tasks after guessing how a command flag works. One run each, p = 0.18 |
| 2026-12-24 | [Bug Hunt Bench](https://github.com/phuryn/bug-hunt-bench), 3 runs each | xhigh 45.0 of 105 in 17 minutes at $11; Hydrogen xhigh 32.7 in 36 minutes at $7 |
| 2026-12-24 | [One user's 354 Antigravity logs](https://www.reddit.com/r/google_antigravity/comments/1yowqbf/parsed_354_antigravity_transcripts_gemini_heliums/), as reported | After pauses of 2 to 3 minutes 53% of turns lost the prompt cache, against none for Hydrogen and Neon. Work with long pauses can cost more than the token price suggests |
| 2026-12-21 | User reports, not verified | One case of uploading a file to the wrong field on a page and not noticing |
| 2026-12-28 | Issue reports with logs, one user each | As an executor waiting for a slow background command it made up system messages and logs and looped, 3 of 3 runs ([report](https://github.com/google-antigravity/antigravity-cli/issues/2813)). Cache gone after pauses of about 5 minutes ([report](https://github.com/google-antigravity/antigravity-cli/issues/2712)). The id `gemini-helium-medium` ran as high until the full label was used ([report](https://github.com/google-antigravity/antigravity-cli/issues/2730)) |
