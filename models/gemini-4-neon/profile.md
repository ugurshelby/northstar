# Gemini 4 Neon — model profile

Model identities for session selection are **Gemini 4 Neon** and **gemini-4-neon**. Apply the [session rules](rules.md) to the current task. The evidence below comes from specific run configurations.

## Where it fits

| Task | Observed result | Boundaries |
| --- | --- | --- |
| Turkish writing from a style brief | Led both Turkish narrative tasks in Northstar v1. Gemini 4 Hydrogen placed second in the myth retelling. | Two guided narratives at the recorded High setting. Use a sample before extending the finding to a different voice or format. |
| Visual depth and lighting | Led that category on the text-only thermostat brief. Claude Opus 5.5 led physical feel and mobile smoothness, and GPT-6.2 Astra led design and minimalism. | Visual depth is a distinct criterion. Use the reference and test touch, keyboard and motion separately. |
| Reference-based UI | Placed second in depth and reference fidelity by the retained v1 results. Gemini 4 Argon led overall on that brief. | One component and one reference. Scope and browser evidence still matter. |
| Data service implementation | Scored 7.67 in the independent v1 standings audit, behind GPT-6.2 Sol at 8.33 and Claude Opus 5.5 at 8.00. It handled short nonempty pages and an incomplete round. | The audit identified early empty pages and client-facing error detail as checks to repeat. It evaluated one API contract. |

## Dated evidence

| Date | Source key | Configuration and observation |
| --- | --- | --- |
| 2026-11-20 | Northstar v1, build ec2fcf1b4b1d | Seven models and seven tasks at each interface's setting labelled High. The table above records the applicable findings. [Northstar v1 methodology and results](../EVIDENCE.md#northstars-own-blind-comparison) |
| 2026-12-24 | Artificial Analysis coding agents | 58.8 at xhigh and 55.2 at high with Antigravity CLI, the highest single-model result read from the page. [Index](https://artificialanalysis.ai/agents/coding-agents) |
| 2026-12-21 | User reports, not verified | Broken screens reported as verified, values carried into months without data, and cache loss above roughly 250K tokens of context. The cause may be the client. |
| 2026-12-14 | Terminal-Bench 4.1, Gemini 4 Neon submission of 2026-11-18 | The official leaderboard lists 61.2% ± 2.8% with Antigravity CLI at xhigh, with Google as submission owner and evaluator. The score applies to this tool and effort. [Terminal-Bench 4.1 result](https://hub.harborframework.com/orgs/terminal-bench/datasets/terminal-bench/5?leaderboard=4-1-0&tab=leaderboard) |
| 2026-12-28 | Artificial Analysis coding agents | Highest on repository questions among the models in our table: 67.7 at xhigh, 59.7 at high. Coding index 58.8 at $9.96 per task at xhigh, 55.2 at $4.10 at high. [Index](https://artificialanalysis.ai/agents/coding-agents) |
| 2026-12-16 | LiveBench, long agent tasks, as reported | 82.6 at $2.87 per solved task, close to Claude Fable 5.2 (82.9 at $10.38). [LiveBench](https://livebench.ai/) |
| 2026-12-28 | User reports, not verified | Rules forgotten within one or two turns in long sessions (4 reports, one blames the client version), a reply from the user or the system made up inside its own turn (2), empty final answers at 89K to 122K cached tokens (1). About ten comments describe it as the planner over cheaper workers. |

Available Northstar evidence has no matched previous-generation comparison or measured long-context reliability result for this configuration. Record a comparable run before changing the rules on either basis.