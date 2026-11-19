# Security policy

## Reporting a vulnerability

Please do not open a public issue. Report it privately through GitHub: **Security → Report a vulnerability** on this repository. Include what you found, how to reproduce it, and what an attacker could do with it.

You will get an answer within a week. Confirmed issues are fixed in a new release and credited to you unless you prefer otherwise.

## What is in scope

- `scripts/cli.mjs`: anything that writes outside the target project, follows links unsafely, runs commands it should not, or weakens a project's git hooks or ignore rules.
- The git hook templates: ways to get kitchen files or secrets past `pre-commit`, or to break `commit-msg`.
- The rules and the catalog: instructions that would lead an agent to leak secrets, skip the owner's approval, or install unreviewed code; a catalog entry whose checked commit contains something harmful.

Third-party skills listed in the catalog are maintained by their own authors. Report problems in those skills to them; tell us too, so the entry can be updated or marked `avoid`.

## Supported versions

Only the latest release gets fixes. Installed projects pick them up through the update workflow.
