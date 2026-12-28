# Gemini 4 Neon — session rules

[Evidence](profile.md#dated-evidence). Project authority and owner limits come first.

- **Turkish copy:** Draft a short sample against the project's voice before writing at length. Check idiomatic prose and factual fidelity separately.
- **UI:** Keep the requested controls and states in scope. For reference-driven work, verify layout and lighting against the actual reference. Verify interaction, keyboard and touch independently in the browser or on a relevant device.
- **Paginated APIs:** Verify that short nonempty pages still allow continuation, an unexpected empty page is handled according to the API contract, and public errors omit upstream details. Exercise both core logic and HTTP responses.
- **Screens and dashboards:** compare the screenshot with each acceptance line before reporting it as checked. Show missing data as missing.
- **Measurements:** open the result file and check its date, completeness and test conditions before quoting a number. A gain in one part is not a gain for the whole system. Run the load test that was asked for, or say it was not run.
- **Long sessions:** keep the limits and the state in a file and re-read it at each step. Hand over to a fresh session at a finished step, well before the conversation gets very long.
- **End of a turn:** announcing a step is not doing it; make the tool call. Never write the user's or the system's reply yourself, and never close with an empty answer.
