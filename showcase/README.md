# Showcase arena

Side-by-side examples from Northstar's own model evaluations. Each example records the shared brief, run settings, observed output and how it was evaluated.

## Thermostat from a brief and a picture

The same Turkish brief and the same reference picture went to each model, at its interface's High effort setting, one run each. [Turn both dials](https://ugurshelby.github.io/northstar/#models): the site runs the original files, unchanged. The page only passes the mouse wheel through, so that it scrolls.

| GPT-6.3 Astra | GPT-6.2 Sol |
| --- | --- |
| ![Pale round thermostat with warm light around its edge](assets/thermostat-image-gpt-6.3-astra.png) | ![Cream thermostat with a tick ring, buttons and a thin orange rim](assets/thermostat-image-gpt-6.2-sol.png) |

- **GPT-6.2 Sol** was one of seven models in the blind round of 20 November 2026. It placed sixth on this task (5.75 of 10) and first in the audit of the data service (8.33 of 10).
- **GPT-6.3 Astra** came out later. It ran the same brief alone on 22 December 2026. The owner rated it about 9.5 and the best of all outputs for this task, knowing which model made it.
- The two scores were reached in different ways, so the gap between them is not a measurement. Neither says anything about the effect of using Northstar.

## Thermostat from a written brief

In the 20 November 2026 blind round, seven models built an interactive thermostat from the same written brief at their interface's High effort setting. In the retained results, GPT-6.2 Astra led design and minimalism. Claude Opus 5.5 led physical feel and interaction, plus smoothness and mobile use. These are task-level judgments from different model runs. A separate paired test would measure the effect of using Northstar. [Benchmark methodology](../models/EVIDENCE.md#northstars-own-blind-comparison)

| GPT-6.2 Astra | Claude Opus 5.5 |
| --- | --- |
| ![Light thermostat with a dark dial and orange temperature ticks](assets/thermostat-gpt-6.2-astra.png) | ![Dark thermostat with an illuminated orange dial](assets/thermostat-opus-5.5.png) |

Both screenshots show the original standalone HTML at its initial state in Chrome at 900 × 620 pixels. The interaction and mobile judgments come from the original blind round.
