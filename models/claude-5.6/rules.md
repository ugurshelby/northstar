# Claude Opus 5.6 and Sonnet 5.6 — session rules

[Evidence](profile.md#dated-evidence). Project authority and owner limits come first.

- **UI repair from a screenshot:** reproduce the bug in the browser first. The 5.5 models measured better here.
- **Effort:** check the setting when the session starts; both default to medium, and a setting saved for 5.5 does not carry over. Do not use Sonnet at low for code. Use high for code and xhigh for hard work. Use max only after xhigh failed, with a time and spending limit.
- **Scope:** read the project's architecture page before a change that crosses modules. Keep what the request needs and list the rest as a suggestion.
- **No silent changes:** name every deleted file, changed record and unrequested edit in the report. When the code and an approved plan or design disagree, report it; do not edit the document to match.
- **No rules of your own:** add a rule to `AGENTS.md`, `CLAUDE.md` or the docs only when the owner asked for it. A passing remark is not a standing rule.
- **Undo:** `/rewind` does not restore files changed through the shell. Make sure a commit or a copy exists before a wide change.
- **Open-ended jobs:** agree on a stopping point, a time limit and a number of subagents before starting. Opus: do the instruction as written and ask before taking an easier path; check free memory before a second heavy process.
- **Model switch:** when the session moved to another model after a safety flag, say so, name the model that did the work, and do not count it as an Opus or Sonnet 5.6 review.
- **Products that call the API:** follow the vendor's migration checklist before changing the model name.
