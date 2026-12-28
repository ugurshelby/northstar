# Evidence behind the routing table

Read this when a choice in [ROUTING.md](ROUTING.md) is questioned or updated, not for everyday work.

Scores are dated and belong to one tool and effort setting. Re-read the source before quoting one.

| Source, read 24 December 2026 | Result |
|---|---|
| [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard) | Opus 5.6 max 70.3, Sonnet 5.6 max 69.4, GPT-6.3 Astra max 68.2, Opus 5.5 and Fable 5.2 max 65.8, Carbon high 64.5, Neon xhigh 61.2, Helium xhigh 60.6, Hydrogen high 56.4 |
| [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | Neon xhigh 58.8, GPT-6.3 Astra max 55.3, Hydrogen xhigh 52.3; Helium xhigh 50.1, high 46.9, medium 33.8, low 13.8. No Opus 5.6 result used here |
| Same index, as reported on 21 December | Fable 5.2 xhigh 58.5 at $15.47 per task, Neon $6.86, GPT-6.3 Astra $6.20, Helium $1.72 |
| [Bug Hunt Bench](https://github.com/phuryn/bug-hunt-bench), 105 bugs in two repositories, blind grading, mostly 3 runs | GPT-6.3 Astra max 64.7 ($27), xhigh 63.3 ($23); Opus 5.6 max 64.3 ($216), xhigh 58.0 ($35), medium 51.0 ($18); Neon xhigh 60.4 ($34); Fable 5.2 max 58.0 ($140); GPT-6.2 Sol max 54.7 ($7); Sonnet 5.6 max 49.0 ($37); Helium xhigh 45.0 ($11); Opus 5.5 max 41.7 ($59); Hydrogen xhigh 32.7 ($7) |
| [Claude Code model documentation](https://code.claude.com/docs/en/model-config#automatic-model-fallback) | Flagged security requests on Opus 5.6 and Fable 5.2 continue on Opus 4.8, on Sonnet 5.6 on Sonnet 5 |
| Artificial Analysis coding agents, as reported on 28 December | Opus 5.6: high 58.7 at $2.06 per task, xhigh 59.7 at $3.11, max 59.8 at $10.92. Sonnet 5.6 high 53.6 at $1.00. Repository questions: Neon xhigh 67.7, Hydrogen xhigh 60.2, Opus 5.6 57.5, Helium xhigh 51.1 |
| Vals, as reported on 28 December | Opus 5.6 max costs 2.5 to 2.9 times high without a better index score. Vals suggests starting with Sonnet 5.6 at high. Building an app from scratch: Sonnet 5.6 83.3, Opus 5.6 80.5 |
| WebDev Arena, as reported on 28 December | GPT-6.3 Astra 1938 at $9.54 per task, Opus 5.6 high 1853 at $3.78 |
| [SWE-bench Multimodal, Vals](https://www.vals.ai/benchmarks/swebench-multimodal) | Opus 5.5 70.2, Fable 5.2 62.3, Opus 5.6 61.7, Sonnet 5.5 58.3, Sonnet 5.6 50.0, GPT-6.3 Astra 43.1 |
| [WebDev Arena](https://arena.ai/leaderboard/webdev), as reported on 21 December | GPT-6.3 Astra 1942, Opus 5.5 1819, Fable 5.2 1818, Neon 1759, Helium 1755. |
| [Gemini API changelog](https://ai.google.dev/gemini-api/docs/changelog) | Argon requests go to Carbon since 15 December 2026. Cache writes on Gemini 4 models cost 1.25 times the input rate from 12 January 2027 |
| [Northstar v1](#northstars-own-blind-comparison) | Prose, thermostat UI and data-service results, plus the image re-run of 22 December |

Placing Opus 5.6 and Sonnet 5.6 rests on two public tests, one vendor-run comparison ([profile](claude-5.6/profile.md)) and the [vendor's guidance](https://platform.claude.com/docs/en/about-claude/models/overview); they are a week old. Northstar has not tested them itself. Rows marked "as reported" come from the weekly research reports; their source pages were not reopened.

## Northstar's own blind comparison

The 20 November 2026 blind comparison (build `ec2fcf1b4b1d`) used seven models, seven isolated tasks per model and the setting labelled High in each interface. The tasks were two guided narratives in Turkish and English, a thermostat from a written brief, a thermostat with an image reference, and an API-backed standings service. These are historical run labels and task-specific observations.

| Task | Observed outcome | How to use it |
|---|---|---|
| Style-guided Turkish narrative | Gemini 4 Neon led both tasks. Gemini 4 Hydrogen placed second on the myth retelling. | Try these on a sample in the actual language and voice. Score idiomatic prose and factual fidelity separately. |
| Style-guided English narrative | Claude Opus 5.5 won both English comparisons. Sonnet 5.5 and Gemini 4 Neon each reached one final. | Use a representative passage and a fact sheet when choosing a drafting model. |
| Interactive UI from a written brief | Claude Opus 5.5 led overall (7.88) and in physical feel and mobile smoothness. Gemini 4 Neon led depth and lighting. GPT-6.2 Astra and Sol placed first and second on visual restraint. | Pick for the component's acceptance criteria. Test the interaction independently of the screenshot. |
| UI from an image | Gemini 4 Argon led the image task (8.75), including fidelity and mobile smoothness. Claude Opus 5.5 led physical feel and Hydrogen placed second on that dimension. Argon scored 5.38 on the written-brief task. | Give the actual reference to a model that can inspect it, and check input behavior in a browser or device. |
| UI from an image, re-run on 22 December 2026 | GPT-6.3 Astra (High, run alone on the same prompt) produced the closest match to the reference, with warm edge light, a tick ring shown only while dragging and cool light at low settings. The owner rated it about 9.5 against about 8 for Argon and the best of all image-task outputs. On the written-brief task it was close to the field. This rating was not blind. | Use GPT-6.3 Astra first for UI from an image plus a written brief. Argon was retired on 15 December 2026; the fallback is in the [routing table](ROUTING.md). Test touch and pointer input in a browser. |
| Turnaround | Gemini 4 Hydrogen was visibly faster during the runs. The timing record is qualitative. | Trial a fast model on bounded work and measure elapsed time and rework in the actual tool. |

The standings task is a useful warning about test coverage. All seven submissions passed the same 14 core tests and five HTTP checks. The independent blind audit used additional fixtures and changed what could be distinguished among them.

| Model | Audit score | Observed strengths and checks worth repeating |
|---|---:|---|
| GPT-6.2 Sol | 8.33 | Rejected malformed upstream data and handled decimal ties. Check short nonempty pages and import-time server startup. |
| Claude Opus 5.5 | 8.00 | Led HTTP and documentation and preserved same-round event order. Check malformed success responses before caching and retry timing. |
| Gemini 4 Neon | 7.67 | Advanced correctly after short pages and included a partially published round. Check early empty pages and error detail exposure. |
| Claude Sonnet 5.5 | 7.33 | Injected time and sleep for testable retry logic. Check partially published rounds and early empty pages. |
| GPT-6.2 Astra | 6.67 | Kept the core small and rejected early empty pages. Check decimal ties, event order and import-time server startup. |
| Gemini 4 Hydrogen | 6.33 | Handled short pages and decimal ties. Check payload shape, event order and client-facing errors. |
| Gemini 4 Argon | 5.00 | Check pagination continuation and required classification fields. |

Use this table to shortlist a model for similar work and pick cases for independent verification. The UI and prose outcomes reflect blind preferences on a small set of briefs, with ordinal tournament results converted to scores. The backend audit evaluated implementations of one contract. Reviewer accuracy, lead-session judgment, long-context reliability and cross-model pipelines need their own trials. V2 and v3 supply those trial designs, and the archive has no candidate results for either round. Availability, pricing and quota are checked in the tool at the time of use.
