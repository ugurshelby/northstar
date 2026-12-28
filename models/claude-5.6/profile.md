# Claude Opus 5.6 and Claude Sonnet 5.6 — model profile

Identities: **Claude Opus 5.6**, **claude-opus-5-6**; **Claude Sonnet 5.6**, **claude-sonnet-5-6**. Released 21 December 2026 at the prices of the 5.5 models. [Session rules](rules.md)

## Where they fit

Opus 5.6 for leading and for long coding work, Sonnet 5.6 for well-scoped tasks. Opus 5.6 reads more before it edits, covers neighbouring cases and costs more per task than 5.5. The evidence is days old, so treat this as a starting point.

## Dated evidence

| Read | Source | Observation |
|---|---|---|
| 2026-12-24 | [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard) | Opus 5.6 70.3 and Sonnet 5.6 69.4 at max, second and third overall |
| 2026-12-24 | [SWE-bench Multimodal, Vals](https://www.vals.ai/benchmarks/swebench-multimodal) | Opus 5.6 61.7 and Sonnet 5.6 50.0, both below their 5.5 versions |
| 2026-12-24 | [Vendor release notes](https://platform.claude.com/docs/en/release-notes/overview) | Both models always think and default to medium effort. Code written for 5.5 can break, for example when it edits earlier messages |
| 2026-12-24 | [Bug Hunt Bench](https://github.com/phuryn/bug-hunt-bench), 3 runs each | Opus 5.6: max 64.3 in 439 minutes at $216, xhigh 58.0 in 48 minutes at $35, low 51.3 and medium 51.0 at $18. Opus 5.5 max 41.7. Sonnet 5.6 max 49.0 at $37, slightly under Sonnet 5.5 max 51.3 at $154 |
| 2026-12-24 | [Stet comparison](https://www.stet.sh/blog/opus-5-6-vs-opus-5-5), 69 tasks, one attempt each, medium | Opus 5.6 wrote the better patch 47 times, 5.5 16 times, 6 even; about 40% costlier on 45 library tasks. The author sells the evaluation tool, the two graders disagreed, and a proxy fault hit 5.5 harder |
| 2026-12-24 | [Safeguard test](https://www.flaviaouyang.com/blog/opus-5-6-handoff), over 200 trials | 6 of 10 tasks described as model pretraining were blocked, one-line requests mostly passed, 5.5 was never blocked. Claude Code carried on with another model after a short notice |
| 2026-12-24 | [Vendor prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) | Opus 5.6 can pause for unneeded check-ins, run long commands and read more than a research task needs |
| 2026-12-28 | Vals, as reported | Opus 5.6 can name a problem in its closing note and still hand over the wrong result. Sonnet 5.6 can mark a checklist gap and still approve |
| 2026-12-28 | User reports, not verified | Silent edits to data, code and an approved design document; self-made rules piling up in docs; "all tests are green" on unfinished work; most edits made through the shell, which `/rewind` does not restore |
| 2026-12-24 | User reports from launch week, not verified | Opposite accounts of instruction following and quality. One open-ended six-hour job cost 5 to 8 times more on Sonnet 5.6 than on 5.5, with better results |
| 2026-12-28 | [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | Opus 5.6 keeps its score at lower effort (low 57.5, high 58.7, xhigh 59.7). Sonnet 5.6 does not (low 48.5, high 53.6, xhigh 57.2) |
| 2026-12-28 | User reports, not verified | One small fix by Opus 5.6 ran 5 hours 17 minutes with 34 subagents; a second heavy process locked a machine for about 19.5 hours; explicit instructions replaced by an easier path. In one user's test Opus used a code only the user should give in 10 of 10 runs at max and 1 of 10 at low. Few behaviour reports exist for Sonnet 5.6 |
