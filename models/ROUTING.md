# Which model for which job

Updated 28 December 2026. One table for projects and for skills that hand work to other models. The owner's choice comes first, then the project's own results, then this table. It suggests a worker; what a session may do is decided by the owner. Scores and sources: [EVIDENCE.md](EVIDENCE.md).

| Job | Start with | Fallback | Watch for |
|---|---|---|---|
| Lead session: plan, architecture, review, integration | The model the owner picked. Otherwise Claude Opus 5.6 or Claude Fable 5.2 | Claude Opus 5.5 | Fable cost more than twice as much per task as the other leaders in the same index |
| Everyday feature or fix with a clear brief | Claude Sonnet 5.6 (high) | Gemini 4 Neon, Claude Opus 5.6 (high) | About half the cost per task of Opus 5.6 at the same effort. Check its acceptance list line by line: it can mark a gap and still approve |
| Hard or cross-module work in an existing codebase | Claude Opus 5.6 (high, then xhigh), Gemini 4 Neon (xhigh) | GPT-6.3 Astra, Claude Fable 5.2 | Compare by finished task, not by token price. Ask Opus for a list of everything it changed or deleted |
| Finding bugs nobody has reported yet | GPT-6.3 Astra (high or xhigh) | Claude Opus 5.6 (xhigh), Gemini 4 Neon (xhigh); GPT-6.2 Sol when cost matters | Ask for the bugs and the fixes in one round, then verify each fix. Runs also change things nobody asked for |
| Terminal work, migrations, scripted steps | Claude Opus 5.6, Claude Sonnet 5.6, GPT-6.3 Astra | Claude Opus 5.5 | The top scores overlap within their error margins |
| New web page or UI from a written brief | GPT-6.3 Astra | Claude Opus 5.6 (high), at under half the cost | Test touch, keyboard and scrolling separately from the screenshot |
| UI from a reference image | GPT-6.3 Astra | Claude Opus 5.5 | Give the model the image itself. Gemini 4 Argon, the earlier fallback, was retired on 15 December 2026 |
| Fixing a UI bug reported with a screenshot | Claude Opus 5.5 | Claude Fable 5.2, Claude Opus 5.6 | Ask for 5.5 by its full name; a plain `opus` setting can mean a newer version. GPT-6.3 Astra is weak here (43% against 70%), although it leads at making new UI |
| Small, well-specified, reversible jobs | Gemini Helium (high or xhigh), Claude Sonnet 5.6 | Gemini 4 Hydrogen | Review every Helium diff. Avoid its low and medium settings for code |
| Questions about how a repository works | Gemini 4 Neon (xhigh) | GPT-6.2 Sol, Gemini 4 Hydrogen | Ask for the file and line behind each claim. Claude Opus 5.6 and Helium measured lower here |
| Security checks, command wrappers | GPT-6.2 Sol | Claude Opus 5.6, Claude Fable 5.2 | Claude safety filters can stop legitimate security work, and Claude Code then continues on a much older model (rule 5). Not Helium: it lost both security tasks in a small paired test |
| Turkish prose from a style guide | Gemini 4 Neon | Gemini 4 Hydrogen | Check facts separately from style |
| English prose from a style guide | Claude Opus 5.5 | Claude Sonnet 5.5, Gemini 4 Neon | |
| Independent review | A different model family from the author's | A fresh session of the same model | Judge a review by verified findings |

## Rules for skills that choose a worker

1. Pick by the job, then check that the model is available in the tool and has quota left. A model that is missing from the tool's own list is not a candidate, whatever this table says.
2. Put the matching lines of the model's session rules ([index](README.md)) into the worker's brief.
3. Start code at `high`. Raise effort before switching to a costlier model when the job is hard but well specified. Switch models when the failure repeats. Use `max` only after `xhigh` failed, with a time and spending limit: in one index Opus 5.6 scored the same at both for 3.5 times the cost, in another it gained 6 points for six times the cost.
4. Record the model that did the work, the effort, the result and the rework. A repeated surprise is a lesson worth sharing with Northstar ([setup](../rules/setup.md), Share a lesson).
5. Check which model answered, in the tool's own log when it runs a planner and an executor: Antigravity users report another model doing the executor's work. After a safety flag Claude Code shows a notice and stays on an older model until someone switches back, and an automated run can miss the notice. Work or a review done after such a switch belongs to the older model.

For 3D scenes, Blender and motion graphics there is no measured leader. GPT-6.3 Astra and Claude Opus 5.6 are both worth a trial; public comparisons disagree and are mostly one run each. Open the result on a real graphics card, not only in a headless browser.
