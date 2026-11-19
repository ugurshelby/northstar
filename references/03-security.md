# 03 Proportional security

Security work follows two sources inside this skill: `security/SECURITY-REFERENCE.md` (rules with IDs, deep detail) and `security/CHECKLIST.md` (common gaps to check when a feature lands). This file decides how much of them a project needs.

## 1. Why calibrate

Every control has a cost: CPU and latency (slow hashes, encryption round trips, extra network hops), complexity (more code paths, more keys to rotate, more ways to lock yourself out), and maintenance. Controls that protect nothing are security theater: they cost the same and give false confidence, and they bury the controls that matter. So the rule is rigorous protection where data is sensitive, plain and fast handling where it is not.

## 2. Classify the data first

| Class | Examples | Handling |
|---|---|---|
| Secret | API keys, tokens, passwords, private keys, connection strings, signing secrets, PINs | Never in code, git, logs, chat or client bundles. Server env or a secret store. Constant-time comparison. Rotate on any leak. Passwords hashed with Argon2id (PW-1..PW-12) unless a managed auth provider owns them |
| Personal | Email, phone, address, precise location, birth date, government IDs, health, payment data, private messages, photos | Collect only what the product needs (G-1). Access checks on every read (EXT-3). Never in logs. Explicit column selection. Encryption at rest beyond the platform default only when the tier says so |
| Private internal | Business rules, admin routes, internal config, unpublished content, cost and quota logic | Server side only, authorized routes, not exposed through over-fetching |
| Public | Marketing copy, public profile data meant to be shown, static assets, open-source code, publishable client keys designed to be public (Supabase anon key, Stripe publishable key) | No hashing, no encryption, no obfuscation. Protect integrity and availability (CDN, cache), not secrecy |

## 3. Security theater to avoid

- Hashing or encrypting data that is shown publicly anyway.
- Treating publishable client keys as secrets. They are public by design; the protection is RLS and server-side checks.
- Obfuscating client JavaScript or encrypting URL parameters as access control (G-2).
- Re-encrypting data the platform already encrypts at rest, unless a requirement like per-tenant keys exists.
- Hashing random UUIDs, signing static files, rate-limiting static assets the CDN already serves.
- Writing your own auth, crypto or session layer when a maintained one exists (G-4).
- Adding a WAF rule, captcha or second factor to a single-user personal tool with no public write path.

## 4. Tiers

Pick the tier at install, write it in `state.json` and `.work/security/PROFILE.md`. Re-evaluate when the product changes (new users, new data types, payments). The tier applies in full from the MVP phase on; a prototype keeps secret hygiene and uses no real personal data or real payments (`references/13-phases.md` §2).

| Tier | Typical project | Apply | Skip |
|---|---|---|---|
| T0 Public static | Portfolio, docs site, landing page, no accounts, no write path | Secret hygiene (1.4, EXT-5), HTTPS and headers (EXT-7), dependency audit (EXT-4) | Auth, encryption, rate limits on reads |
| T1 Personal tool | Single owner app, PIN or private deploy, no other users' data | T0 + fail-closed access gate, constant-time secret checks, rate limit and spend caps on anything paid or expensive (DOS-1..DOS-5, DOS-9) | Multi-tenant controls, encryption at rest beyond platform |
| T2 Multi-user app | Accounts, user content, personal data | T1 + authorization on every object (EXT-3, RLS), sessions and CSRF (EXT-2), injection and output encoding (EXT-1), over-fetching checks, logging without PII (EXT-6), backups (EXT-8), privacy decisions flagged to owner (EXT-9) | Envelope encryption unless F3 data is highly sensitive |
| T3 Sensitive or regulated | Payments, health, ID documents, secrets on behalf of users, B2B tenants | T2 + full facets F1-F7 as applicable: envelope encryption with KMS (ENC-1..ENC-7, KEY-1..KEY-6), audit logging, key rotation, regular audits at high effort | Nothing by default; deviations recorded |

AI features (F6) add DOS-9, DOS-10 and EXT-10 at any tier: token and spend caps, bounded agent loops, untrusted content treated as data.

## 5. Project files

- `.work/security/PROFILE.md`: tier, facets with code locations, platform notes, chosen parameters, sensitive paths, deviations, owner decisions. Template in `templates/work/security/PROFILE.md`.
- `.work/security/AUDIT.md`: audit log and reminder state. Template in `templates/work/security/AUDIT.md`.
- Audit reports: `.work/security/audit-YYYY-MM-DD.md`.

All three are kitchen files and never committed.

## 6. Working rules

- Read `SECURITY-REFERENCE.md` §0 and §1 before touching auth, passwords, crypto, secrets, tokens, public endpoints, paid APIs or AI features. Read the matching domain section only when the task touches it.
- When a feature adds a public endpoint, a new data type, a third-party integration or an AI call, run the relevant items in `CHECKLIST.md`.
- Never open `.env*` files except `.env.example`. Refer to secrets by name only. A secret found in code or history: report name and location, rotate first, then remove.
- Sensitive-path changes get an L3 review before they reach the main branch (reference §1.1).
- Audits run on owner request; agents only remind (reference §13).
