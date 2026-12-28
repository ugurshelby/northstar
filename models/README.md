# Notes for the model that is running

Choosing a model for a job: [ROUTING.md](ROUTING.md). This page is for the model already at work.

Match the model name your tool reports to a row, ignoring case, and read its rules once. No match, or no reported name: the project's rules are enough. A family name alone, such as "Claude" or "Opus", is not a match.

| Model | Rules | Evidence |
|---|---|---|
| Claude Opus 5.6, claude-opus-5-6, Claude Sonnet 5.6, claude-sonnet-5-6 | [rules](claude-5.6/rules.md) | [profile](claude-5.6/profile.md) |
| Claude Fable 5.2, claude-fable-5-2 | [rules](claude-fable-5.2/rules.md) | [profile](claude-fable-5.2/profile.md) |
| Claude Opus 5.5, claude-opus-5-5 | [rules](claude-opus-5.5/rules.md) | [profile](claude-opus-5.5/profile.md) |
| GPT-6.3 Astra, gpt-6.3-astra | [rules](gpt-6.3-astra/rules.md) | [profile](gpt-6.3-astra/profile.md) |
| GPT-6.2 Sol, gpt-6.2-sol | [rules](gpt-6.2-sol/rules.md) | [profile](gpt-6.2-sol/profile.md) |
| Gemini 4 Neon, gemini-4-neon | [rules](gemini-4-neon/rules.md) | [profile](gemini-4-neon/profile.md) |
| Gemini Helium, gemini-helium | [rules](gemini-helium/rules.md) | [profile](gemini-helium/profile.md) |

Each file holds at most ten rules, only about behaviour seen in that model. General rules belong in `rules/`. They are refreshed weekly from measurements and user reports ([how](https://github.com/ugurshelby/northstar/blob/main/MAINTENANCE.md)).
