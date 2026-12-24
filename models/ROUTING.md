# Which model for which job

Checked 24 December 2026. One table for projects and for skills that hand work to other models. The owner's choice comes first, then the project's own results, then this table. It suggests a worker; it never grants authority ([operating model](../references/01-operating-model.md) §3).

| Job | Start with | Fallback | Watch for |
|---|---|---|---|
| Lead session: plan, architecture, review, integration | The model the owner picked. Otherwise Claude Opus 5.6 or Claude Fable 5.2 | Claude Opus 5.5 | Fable cost more than twice as much per task as the other leaders in the same index |
| Feature or fix inside an existing codebase | Claude Opus 5.6, Gemini 4 Neon (xhigh), Claude Fable 5.2 | GPT-6.3 Astra, Claude Sonnet 5.6 | Compare by finished task, not by token price |
| Finding bugs nobody has reported yet | GPT-6.3 Astra (high or xhigh) | Claude Opus 5.6 (xhigh), Gemini 4 Neon (xhigh); GPT-6.2 Sol when cost matters | Ask for the bugs and the fixes in one round, then verify each fix. Runs also change things nobody asked for |
| Terminal work, migrations, scripted steps | Claude Opus 5.6, Claude Sonnet 5.6, GPT-6.3 Astra | Claude Opus 5.5 | The top scores overlap within their error margins |
| New web page or UI from a written brief | GPT-6.3 Astra | Claude Opus 5.5 | Test touch, keyboard and scrolling separately from the screenshot |
| UI from a reference image | GPT-6.3 Astra | Claude Opus 5.5 | Give the model the image itself. Gemini 4 Argon, the earlier fallback, was retired on 15 December 2026 |
| Fixing a UI bug reported with a screenshot | Claude Opus 5.5 | Claude Fable 5.2, Claude Opus 5.6 | GPT-6.3 Astra is weak here (43% against 70%), although it leads at making new UI |
| Small, well-specified, reversible jobs | Gemini Helium (high or xhigh), Claude Sonnet 5.6 | Gemini 4 Hydrogen | Review every Helium diff. Avoid its low and medium settings for code |
| Security checks, command wrappers, questions about how a repository works | GPT-6.2 Sol | Claude Opus 5.6, Claude Fable 5.2 | Claude safety filters can stop legitimate security work, and Claude Code then continues on a much older model (rule 5). Not Helium: it lost both security tasks in a small paired test and drops on repository questions |
| Turkish prose from a style guide | Gemini 4 Neon | Gemini 4 Hydrogen | Check facts separately from style |
| English prose from a style guide | Claude Opus 5.5 | Claude Sonnet 5.5, Gemini 4 Neon | |
| Independent review | A different model family from the author's | A fresh session of the same model | Judge a review by verified findings |

## Rules for skills that choose a worker

1. Pick by the job, then check that the model is available in the tool and has quota left. A model that is missing from the tool's own list is not a candidate, whatever this table says.
2. Put the matching lines of the model's session rules ([index](README.md)) into the worker's brief.
3. Raise effort before switching to a costlier model when the job is hard but well specified. Switch models when the failure repeats. Use `max` only with a time and spending limit: in one test Opus 5.6 gained 6 points over `xhigh` for six times the cost and nine times the time.
4. Record the model that did the work, the effort, the result and the rework. A repeated surprise is a lesson worth proposing to the master ([lifecycle](../references/10-self-update.md) §5).
5. Check which model answered. After a safety flag Claude Code shows a notice and stays on an older model until someone switches back, and an automated run can miss the notice. Work or a review done after such a switch belongs to the older model.

For 3D scenes, Blender and motion graphics there is no measured leader. GPT-6.3 Astra and Claude Opus 5.6 are both worth a trial; public comparisons disagree and are mostly one run each. Open the result on a real graphics card, not only in a headless browser.

## Evidence

Scores are dated and belong to one tool and effort setting. Re-read the source before quoting one.

| Source, read 24 December 2026 | Result |
|---|---|
| [Terminal-Bench 4.1](https://www.tbench.ai/leaderboard) | Opus 5.6 max 70.3, Sonnet 5.6 max 69.4, GPT-6.3 Astra max 68.2, Opus 5.5 and Fable 5.2 max 65.8, Carbon high 64.5, Neon xhigh 61.2, Helium xhigh 60.6, Hydrogen high 56.4 |
| [Artificial Analysis coding agents](https://artificialanalysis.ai/agents/coding-agents) | Neon xhigh 58.8, GPT-6.3 Astra max 55.3, Hydrogen xhigh 52.3; Helium xhigh 50.1, high 46.9, medium 33.8, low 13.8. No Opus 5.6 result used here |
| Same index, as reported on 21 December | Fable 5.2 xhigh 58.5 at $15.47 per task, Neon $6.86, GPT-6.3 Astra $6.20, Helium $1.72 |
| [Bug Hunt Bench](https://github.com/phuryn/bug-hunt-bench), 105 bugs in two repositories, blind grading, mostly 3 runs | GPT-6.3 Astra max 64.7 ($27), xhigh 63.3 ($23); Opus 5.6 max 64.3 ($216), xhigh 58.0 ($35), medium 51.0 ($18); Neon xhigh 60.4 ($34); Fable 5.2 max 58.0 ($140); GPT-6.2 Sol max 54.7 ($7); Sonnet 5.6 max 49.0 ($37); Helium xhigh 45.0 ($11); Opus 5.5 max 41.7 ($59); Hydrogen xhigh 32.7 ($7) |
| [Claude Code model documentation](https://code.claude.com/docs/en/model-config#automatic-model-fallback) | Flagged security requests on Opus 5.6 and Fable 5.2 continue on Opus 4.8, on Sonnet 5.6 on Sonnet 5 |
| [SWE-bench Multimodal, Vals](https://www.vals.ai/benchmarks/swebench-multimodal) | Opus 5.5 70.2, Fable 5.2 62.3, Opus 5.6 61.7, Sonnet 5.5 58.3, Sonnet 5.6 50.0, GPT-6.3 Astra 43.1 |
| [WebDev Arena](https://arena.ai/leaderboard/webdev), as reported on 21 December | GPT-6.3 Astra 1942, Opus 5.5 1819, Fable 5.2 1818, Neon 1759, Helium 1755. Opus 5.6 not yet compared |
| [Gemini API changelog](https://ai.google.dev/gemini-api/docs/changelog) | Argon requests go to Carbon since 15 December 2026. Cache writes on Gemini 4 models cost 1.25 times the input rate from 12 January 2027 |
| [Northstar v1](../references/14-model-routing.md#3-what-the-v1-benchmark-showed) | Prose, thermostat UI and data-service results, plus the image re-run of 22 December |

Placing Opus 5.6 and Sonnet 5.6 rests on two public tests, one vendor-run comparison ([profile](claude-5.6/profile.md)) and the [vendor's guidance](https://platform.claude.com/docs/en/about-claude/models/overview); they are three days old. Northstar has not tested them itself.
