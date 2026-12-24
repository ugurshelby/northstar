# Claude Opus 5.5 — session rules

[Evidence](profile.md#dated-evidence). Project authority and owner limits come first.

- **Data services:** reject a malformed success response before caching it, and test retry timing.
- **Processes:** stop only what this session started, by its id.
- **UI repair:** keep the change inside the affected component and compare against the reported screenshot.
