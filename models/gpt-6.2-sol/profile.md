# GPT-6.2 Sol — model profile

Identities: **GPT-6.2 Sol**, **gpt-6.2-sol**. Released 17 November 2026. [Session rules](rules.md)

## Where it fits

A cheap second pair of eyes and a worker for well-described jobs. One index puts its best score at xhigh, another sees no difference between efforts. Weak at questions about how a repository works, and it can stop before the job is done.

## Dated evidence

| Read | Source | Observation |
|---|---|---|
| 2026-12-28 | [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | xhigh 49.8 at $0.90, high 47.5 at $0.76, max 48.6 at $1.22. Repository questions 51.3 at best, against 59.9 for GPT-6.1 Sol |
| 2026-11-19 | [VulcanBench](https://vulcanbench.com/models/gpt-6-2-sol.html), as reported | 88.4 to 89.0 at all five efforts |
| 2026-12-28 | [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard), as reported | 61.5 at max |
| 2026-12-24 | [Bug Hunt Bench](https://github.com/phuryn/bug-hunt-bench) | 54.7 of 105 at max for $7 |
| 2026-11-29 | [Stet comparison](https://www.stet.sh/blog/gpt-6-2-sol-vs-gpt-6-1-sol), as reported | Treated limits the brief did not name as out of scope and stopped after narrow tests. Hidden tests 11 of 24, against 9 for 6.1. With skills on it started 33 subagents and the median cost rose from $0.39 to $1.34 at medium without a better result. The author sells the evaluation tool |
| 2026-11-19 | [CodeRabbit](https://www.coderabbit.ai/blog/gpt-6-2-sol-and-astra-review), as reported | As a reviewer at high it found 60 of 81 known problems, 58 for 6.1, but only 25.9% of its comments were right, against 35.3%. One run each, other models in the pipeline changed too, and the author sells code review |
| 2026-11-20 | [Northstar v1](../EVIDENCE.md#northstars-own-blind-comparison) | First in the data-service audit, 8.33 |
| 2026-12-28 | User reports, not verified | Stops before the approved work is done (6 or more, one traced to a wrong client instruction that was later fixed; pinning high helped some). Security warnings interrupt ordinary debugging and review (7 or more, no cure known) |
