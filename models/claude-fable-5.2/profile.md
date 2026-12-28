# Claude Fable 5.2 — model profile

Identities: **Claude Fable 5.2**, **claude-fable-5-2**. [Session rules](rules.md)

## Where it fits

Planning, architecture and review, and long agent work when cost matters less. In the coding index and the terminal benchmark below, Claude Opus 5.6 scores higher for much less money. Most praise for its planning dates from its launch and compares it with Opus 5.5, not 5.6.

## Dated evidence

| Read | Source | Observation |
|---|---|---|
| 2026-12-28 | [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | high 58.2 at $7.51, xhigh 58.5 at $15.47, max 55.7 at $44.22. Opus 5.6 xhigh 59.7 at $3.11. Repository questions 63.7 at medium, above Opus 5.6 |
| 2026-12-16 | [LiveBench](https://livebench.ai/), long agent tasks, as reported | First with 82.9 at $10.38 per solved task; Gemini 4 Neon 82.6 at $2.87. Opus 5.6 not listed |
| 2026-12-24 | [SWE-bench Multimodal, Vals](https://www.vals.ai/benchmarks/swebench-multimodal) | 62.3, second after Opus 5.5 |
| 2026-12-24 | [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard) | 65.8 at max; Opus 5.6 70.3 |
| 2026-12-21 | [Vals](https://www.vals.ai/research/claude-opus-sonnet-5-6-evaluation), as reported | Safety filters stopped 17 terminal runs, against 26 for Opus 5.6 |
| 2026-12-28 | User reports, not verified | Written rules broken and scope changed without saying so (8 or more), work reported as done when it was not done or not checked, or handed back to the user (4), decisions turned into rigid rules (3), quota used up fast by subagents and re-reading (5 or more; one request with 47 subagents took 98 to 99% of a week's Fable quota in 48 minutes) |
