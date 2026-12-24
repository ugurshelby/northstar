# 14 Model routing and evaluation

The current job-to-model table is [models/ROUTING.md](../models/ROUTING.md). This file explains how to use it, how to split work, and how to test a model yourself.

Use this guide when a task calls for a model choice, a separate reviewer or a handoff. [Operating model](01-operating-model.md) sets the authority for each role. [Quality gates](07-quality-gates.md) sets the proof each change needs.

## 1. Pick a model for the work

1. Identify the deliverable and the dimension that can make it fail. Examples include exact calculation, reference fidelity, responsive input, natural prose in the target language, or resolving contradictory decisions.
2. Use the owner's requested model or choose among the models and tools available in the current session. Check access to the repository, test commands, browser, reference images and other required inputs. Model, interface, tools and reasoning effort all affect what a run can deliver.
3. Start with a model and effort that have passed comparable work within the time and budget for this project. For a reversible task with weak evidence, try a small representative slice with explicit acceptance checks. Reserve heavier runs for a specific gap such as cross-module reasoning, ambiguous requirements or repeated failures. Effort labels are specific to the model and interface. Compare actual results, time and usage across runs.
4. If a model or quota becomes unavailable, pick a fallback with the same required tools and task fit. Preserve the brief, review gates and assigned authority. Hand the owner a task card if the next session needs to be started manually.

## 2. Split work at a boundary you can verify

- Keep one lead session accountable for the brief, decisions, integration and final proof. Use workers for scoped implementation or read-only investigation. Give each worker a disjoint file set or a defined interface and use the existing [task card](../templates/work/tasks/00-template.md).
- In a visual-reference task, separate geometry, lighting and composition from input, motion and responsiveness in the acceptance criteria. A second pass can improve one dimension while preserving the other. For a data service, run core and HTTP checks separately and run them together after integration.
- Use an independent reviewer when the phase or risk requires one. A fresh session with the brief or contract, the files or diff, and permission to inspect is enough to start. A different model family is an option when available. Ask for evidence, impact and a repair for each finding. Evaluate review quality on verified findings and false positives.
- Use `.work/PLAN.md` for the handoff, `.work/DECISIONS.md` for settled decisions and the session log for measured checks. When source documents disagree, cite both. Use the latest applicable decision when it explicitly supersedes an older one, surface unresolved conflicts, and mark answers that have no source.

## 3. What the v1 benchmark showed

The 20 November 2026 blind comparison (build `ec2fcf1b4b1d`) used seven models, seven isolated tasks per model and the setting labelled High in each interface. The tasks were two guided narratives in Turkish and English, a thermostat from a written brief, a thermostat with an image reference, and an API-backed standings service. These are historical run labels and task-specific observations.

| Task | Observed outcome | How to use it |
|---|---|---|
| Style-guided Turkish narrative | Gemini 4 Neon led both tasks. Gemini 4 Hydrogen placed second on the myth retelling. | Try these on a sample in the actual language and voice. Score idiomatic prose and factual fidelity separately. |
| Style-guided English narrative | Claude Opus 5.5 won both English comparisons. Sonnet 5.5 and Gemini 4 Neon each reached one final. | Use a representative passage and a fact sheet when choosing a drafting model. |
| Interactive UI from a written brief | Claude Opus 5.5 led overall (7.88) and in physical feel and mobile smoothness. Gemini 4 Neon led depth and lighting. GPT-6.2 Astra and Sol placed first and second on visual restraint. | Pick for the component's acceptance criteria. Test the interaction independently of the screenshot. |
| UI from an image | Gemini 4 Argon led the image task (8.75), including fidelity and mobile smoothness. Claude Opus 5.5 led physical feel and Hydrogen placed second on that dimension. Argon scored 5.38 on the written-brief task. | Give the actual reference to a model that can inspect it, and check input behavior in a browser or device. |
| UI from an image, re-run on 22 December 2026 | GPT-6.3 Astra (High, run alone on the same prompt) produced the closest match to the reference, with warm edge light, a tick ring shown only while dragging and cool light at low settings. The owner rated it about 9.5 against about 8 for Argon and the best of all image-task outputs. On the written-brief task it was close to the field. This rating was not blind. | Use GPT-6.3 Astra first for UI from an image plus a written brief. Argon was retired on 15 December 2026; the fallback is in the [routing table](../models/ROUTING.md). Test touch and pointer input in a browser. |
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

## 4. Run a small comparison when the choice matters

1. Start candidates from the same brief, inputs and repository revision in separate clean sessions. Hold tool access and time budget steady where possible. Record the exact model label, interface, effort, elapsed time, usage where available, and any differences in inputs or access. Also record the client version, enabled tools, cache behaviour where shown, interrupted runs, and whether the tool switched models during the run. Keep billed cost, list-price estimates and subscription usage apart.
2. Keep scoring fixtures and other candidates' work out of the builder's context. Run the same deterministic checks for everyone, then probe likely gaps independently. For subjective work, hide authorship, vary presentation order, and compare each acceptance dimension on its own. Record the conditions and rubric with the result.
3. For debugging, verify the existing suite and focused regressions, public interfaces, protected files and scope. For planning or review, score source-backed findings, dependencies, open decisions and false positives. For long-context synthesis, score superseded decisions, conflicts, missing evidence and citations. For UI and data work, combine deterministic checks with device or browser evidence.
4. Record the result and reason for the chosen route in the project log or decision file. Recheck with a small comparable task when the model, tools or work changes materially.

Sources in the benchmark archive are `v1-sonuclar.md` §§1–5, `v1-backend-denetim-raporu.md`, `v1-ilerleme-kaydi.md`, and the v2 and v3 prompt packs. The retained final ballot covers the four image-reference categories. The written-brief UI result comes from the final report. The baseline backend pass counts also appear in the audit's machine-readable results.
