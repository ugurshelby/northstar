# Model profiles and session rules

To choose a model for a job, read [ROUTING.md](ROUTING.md). This page covers the model already running. The [routing guide](../references/14-model-routing.md) explains how to evaluate one. A profile holds dated research and benchmark evidence. Its session rules contain the short, actionable checks for that model. Load the rules at the start of a matching session. Open the profile when deciding which model to use or reviewing an evidence update.

## Select the rules

Use the configured or tool-reported model identity for the current session. If the tool hides it, use an explicit model identity supplied by the owner. Compare the trimmed name to an exact alias in the table, ignoring case. Model family, agent application and writing style alone are insufficient to identify a model. When the name is unknown or unmatched, follow the generic project rules.

| Recognized aliases | Profile | Session rules |
| --- | --- | --- |
| Gemini 4 Neon, gemini-4-neon | [Gemini 4 Neon profile](gemini-4-neon/profile.md) | [Gemini 4 Neon rules](gemini-4-neon/rules.md) |
| Gemini Helium, gemini-helium | [Gemini Helium profile](gemini-helium/profile.md) | [Gemini Helium rules](gemini-helium/rules.md) |
| GPT-6.3 Astra, gpt-6.3-astra | [GPT-6.3 Astra profile](gpt-6.3-astra/profile.md) | [GPT-6.3 Astra rules](gpt-6.3-astra/rules.md) |
| Claude Opus 5.5, claude-opus-5-5 | [Claude Opus 5.5 profile](claude-opus-5.5/profile.md) | [Claude Opus 5.5 rules](claude-opus-5.5/rules.md) |
| Claude Opus 5.6, claude-opus-5-6, Claude Sonnet 5.6, claude-sonnet-5-6 | [Claude 5.6 profile](claude-5.6/profile.md) | [Claude 5.6 rules](claude-5.6/rules.md) |

Apply the rules that match the task and current run conditions. Project instructions, owner autonomy and model authority take precedence. When a session changes model, load the rules for the new identity.

## Maintain a profile

Use one directory per specific model, or one for a release whose models share their rules. Update ROUTING.md in the same change when a finding moves a job to another model. Record the official naming and availability separately from measured capability. Add a dated research entry with a stable source key, the finding, evidence type, exact configuration, comparison basis and link. Keep superseded evidence with a note pointing to the replacement. Update short session rules when a verified finding justifies a concrete change. Keep raw reports and unverified claims in the maintenance intake.
