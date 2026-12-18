# Model profiles and session rules

Use this index with the [model routing guide](../references/14-model-routing.md). A profile holds dated research and benchmark evidence. Its session rules contain the short, actionable checks for that model. Load the rules at the start of a matching session. Open the profile when deciding which model to use or reviewing an evidence update.

## Select the rules

Use the configured or tool-reported model identity for the current session. If the tool hides it, use an explicit model identity supplied by the owner. Compare the trimmed name to an exact alias in the table, ignoring case. Model family, agent application and writing style alone are insufficient to identify a model. When the name is unknown or unmatched, follow the generic project rules.

| Recognized aliases | Profile | Session rules |
| --- | --- | --- |
| Gemini 4 Neon, gemini-4-neon | [Gemini 4 Neon profile](gemini-4-neon/profile.md) | [Gemini 4 Neon rules](gemini-4-neon/rules.md) |

Apply the rules that match the task and current run conditions. Project instructions, owner autonomy and model authority take precedence. When a session changes model, load the rules for the new identity.

## Maintain a profile

Use one directory per specific model. Record the official naming and availability separately from measured capability. Add a dated research entry with a stable source key, the finding, evidence type, exact configuration, comparison basis and link. Keep superseded evidence with a note pointing to the replacement. Update short session rules when a verified finding justifies a concrete change. Keep raw reports and unverified claims in the maintenance intake.
