# Contributing

Thanks for helping. Northstar is a set of rules, workflows and one small script, so most contributions are writing: a clearer rule, a missing case, a better default, a new skill in the catalog.

## Before you start

- For anything larger than a typo, open an issue first so we agree on the change before you spend time on it.
- Read [SKILL.md](SKILL.md) and the reference you want to change. Each topic lives in exactly one file; extend that file instead of adding a parallel one.

## What makes a good change

- **Generic.** It helps every project, not one stack or one person. Notes that only fit one framework belong in the project that uses it.
- **Plain.** Short sentences, concrete rules, one rule per line. Write for an agent that follows text literally and an owner who is not an engineer.
- **Consistent.** If a change makes another file wrong, fix that file in the same pull request.
- **Recorded.** Add a line to [CHANGELOG.md](CHANGELOG.md) under "Unreleased", and a "Projects:" note when installed projects need to do something on update.

## Suggesting a skill for the catalog

Use the "Skill suggestion" issue form. A skill is listed only after a review:

- the repository has a license and is actively maintained;
- its files are read at a specific commit, including every script it runs;
- no telemetry, no remote code execution at runtime, no writes outside the project, no instructions that override the owner;
- it does something the existing entries do not.

The review steps are in [rules/skills.md](rules/skills.md), Adding one. Northstar never copies third-party skills; the list links to them.

## Checks

```bash
node scripts/cli.mjs verify --skill
```

It checks every link and path in the docs, the frontmatter, versions, JSON files and hook line endings. CI runs it on Linux, macOS and Windows, together with an install smoke test.

## Pull requests

- One topic per pull request.
- Conventional commit messages (`docs(security): ...`, `fix(cli): ...`), written about what changed and why.
- No generated filler, no AI trailers or co-author lines.

By contributing you agree that your work is released under the [MIT License](LICENSE) and that you follow the [Code of Conduct](CODE_OF_CONDUCT.md).
