# Security: checks for small apps

Apply a check where the feature exists, also in a prototype that is reachable from the internet. Use test accounts and made-up data. Repeat a check when its route, permission, integration or data changes. The project's sensitive paths, providers and accepted exceptions are in `.work/security/PROFILE.md`. When `policies.work` is `none`, check the code and project rules for these and report profile and audit findings in the reply (`continuity.md`).

**In proportion.** Protect secrets, personal data, money and access strictly. Do not hash, encrypt or hide what is public anyway, such as publishable client keys, and do not build your own sign-in or encryption when a maintained one exists. A single-user tool still needs a closed door and a spending limit; it does not need tenant isolation.

## Secrets

- Keys and tokens live in a server-side store, one set per environment. They never reach logs, URLs, screenshots, client bundles or build output. Session recordings and signed-in browser traces count as secrets.
- Search history and built files with a scanner that hides the matches. Report a finding by name and place.
- After a leak: tell the owner, replace the key at once, then remove the copies and check that the old key no longer works.

## Access

- Closed by default. Take the user and tenant from the verified session, never from the request. Check permission for the exact object on every read, write, delete, download, export and background job.
- Test with two accounts: swap the other account's ids into paths, bodies and queries. Expect a refusal, no private fields and no side effect. Repeat signed out.
- Supabase and similar: row-level security on every exposed table, explicit grants, ownership checks inside privileged functions. The service key stays on the server.
- List the fields a caller may write and receive. A caller cannot set an owner, role, price or quota. Shared caches never hold one user's answer for another.

## Input, output, files

- Validate on the server. Pass values to SQL through the driver's parameter binding, never by building the query text; pick dynamic table and column names from a fixed list. Encode output for the place it lands in, clean allowed HTML with a maintained library.
- When the server fetches an address a user gave: allow only needed hosts and protocols, block internal and metadata addresses, check each redirect, limit size and time.
- Uploads: allow named formats, check the content and the unpacked size, create your own file names, keep them away from code, and require permission for private downloads.

## Sign-in and sessions

- Prefer a maintained sign-in service or library. Require a second factor for administrators. Limit attempts per account and per source. Recovery answers the same for known and unknown addresses.
- Own password storage: Argon2id through a maintained library, at least 19 MiB memory, 2 iterations, parallelism 1 (OWASP Password Storage Cheat Sheet), upgraded at the next sign-in when weaker.
- Session and reset tokens come from a secure random source. Reset links expire and work once. Sign-out and revocation really end the session.
- Session cookies: `Secure`, `HttpOnly`, a fitting `SameSite`. Changes made with cookie sign-in are protected against forged requests. Webhooks verify the signature and tolerate repeats. Compare secrets in constant time.

## Public endpoints, paid services, AI

- Refuse malformed, oversized and unauthorized requests before any costly work. Limit rate, size, run time and retries per user and per source.
- Anything billed per use has a limit per user, a total spending ceiling and an off switch. Test what happens when the limit is reached.
- Text from users, documents, web pages and tools is untrusted input to a model. Permissions are enforced outside the model, on every tool call. Limit its data, tools, steps and spending, and ask a person before a consequential action. Test with a document that tells the model to leak data.

## Dependencies, personal data, recovery

- Commit the lockfile and install from it. Check that a package is the real one before adding it. Look at alerts for what ships.
- Collect only the personal data the product needs. Purpose, retention and deletion are the owner's decision. Keep it out of logs and analytics.
- HTTPS everywhere, a content security policy, and cross-origin access with credentials only for named origins.
- Backups run by themselves, are access-limited, and a restore has been tried.

## Beyond this page

Payments data, health data, identity documents, secrets held for other people, contractual key separation and old password databases need project-specific rules from the current official source and an outside review. Write those into the profile. A full audit runs when the owner asks or before a launch; record date, scope, findings and what was not checked in `.work/security/AUDIT.md`.
