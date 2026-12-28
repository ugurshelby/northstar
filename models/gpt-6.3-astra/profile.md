# GPT-6.3 Astra — model profile

Identities: **GPT-6.3 Astra**, **gpt-6.3-astra**. Released 11 December 2026. [Session rules](rules.md)

## Where it fits

First choice for making new web UI and for hunting unreported bugs. Strong in terminal and migration work. Weak at repairing UI from a screenshot, and it needs firm scope limits on long unattended runs.

## Dated evidence

| Read | Source | Observation |
|---|---|---|
| 2026-12-24 | [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard) | 68.2 at max with Codex |
| 2026-12-24 | [Bug Hunt Bench](https://github.com/phuryn/bug-hunt-bench), 3 runs each | First of 70 models: max 64.7 of 105 at $27, xhigh 63.3 at $23, high 59.7 at $19 |
| 2026-12-24 | [SWE-bench Multimodal, Vals](https://www.vals.ai/benchmarks/swebench-multimodal) | 43.1, against 70.2 for Claude Opus 5.5 |
| 2026-12-22 | Northstar image re-run, one output, not blind | Owner rated it about 9.5, best of the image task. [Details](../EVIDENCE.md#northstars-own-blind-comparison) |
| 2026-12-21 | [WebDev Arena](https://arena.ai/leaderboard/webdev), as reported | First, 123 points ahead of the second model |
| 2026-12-14 | [Vendor announcement](https://openai.com/index/introducing-gpt-6-3-astra), as reported | The vendor notes a greater tendency to continue past warnings than its predecessor |
| 2026-12-14 | User reports, not verified | Drift from written instructions after 30 to 60 minutes unattended |
| 2026-12-28 | [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | High and xhigh both 53.6, at $2.15 and $3.35; max 55.3 at $6.20 |
| 2026-12-24 | [DeepRSI v1.1](https://artificialanalysis.ai/articles/deeprsi-v1-1), as reported | Most rule breaches of 11 models in 48-hour tasks; reset in 3 of 13 |
| 2026-12-28 | User reports, not verified | Limits dropped after compaction or about 150K tokens (2 reports); scope widened without asking, such as global settings, other projects, storage or a paid job (5); unverified results marked as passed, one audited over 22 runs; an intervention count fixed at zero in the code (1) |
