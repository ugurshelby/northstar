<!-- security-reference v2 -->
# SECURITY REFERENCE (agent-facing, project-agnostic)

Built from four owner-supplied guides (Argon2id migration, Argon2id vs scrypt, enterprise architecture security standard, developer crypto guide), deduplicated into rules with IDs.
Tags: `[ext]` = not from those guides (general practice, kept so audits are not falsely "complete"). `[verify]` = re-check against the current OWASP / NIST / RFC page before an audit relies on it.
MUST / MUST NOT = non-negotiable. SHOULD = default; deviate only with a recorded reason (1.3).

## How to use this file
- Do not load it whole every session. Always read section 0 and 1. Read a domain section (3-9) only when the task touches it. Read 12-13 when auditing or reminding.
- Each project keeps an overlay in `.work/security/PROFILE.md` (section 14) that adapts this reference to the project. The overlay never weakens a MUST rule without a recorded deviation.
- Findings, `.work/OPEN.md` entries and audit reports cite rule IDs (PW-4, ENC-5, ...).

## 0. Quick card (every agent, every level)
1. Never write custom crypto, never ECB, never raw RSA. Use standard algorithms through maintained libraries. (G-4, ENC-2, ENC-3)
2. Passwords: Argon2id with an OWASP profile. scrypt only as fallback, PBKDF2 only if FIPS 140 is mandatory. Never MD5/SHA-1/plain SHA-256. (PW-1..PW-4)
3. Anything unguessable (keys, IVs/nonces, salts, tokens, session IDs, reset links) comes from a CSPRNG, never `Math.random`/`rand`/`random.random`. (RNG-1..RNG-3)
4. Never hard-code, commit, log or print secrets. No keys in env vars for KEKs, no keys next to the data they protect. (1.4, ENC-7)
5. Data at rest: AEAD (AES-GCM/CCM), envelope encryption (DEK/KEK), KEK in KMS/HSM, AAD binds tenant/object. (ENC-1..ENC-7)
6. Public endpoint that triggers expensive work (hashing, search, LLM, serverless): cheap validation first, per-identity rate limits, hard spend caps, circuit breakers, capped agent loops. (DOS-1..DOS-10)
7. Store less. Do not keep card data, ID numbers or personal data you do not need. (G-1)
8. Cannot meet a rule or the project deviates: do not decide silently. L3 records a deviation (1.3); everyone else writes to `.work/OPEN.md` with the rule ID.
9. At session start run the reminder check (section 13). One line to the owner at most, never block work.

## 1. Authority by model level (matches references/01-operating-model.md §3)
| Level | Who | Security work allowed |
|---|---|---|
| L3 DECIDER | Opus-class or higher, effort medium+ (use high for audits and crypto design) | Design and change auth, crypto, key management, hash migrations, secrets handling. Run audits. Write `.work/security/PROFILE.md`. Record deviations. Fix findings |
| L2 BUILDER | Sonnet-class, Opus at low effort | Implement planned security changes exactly as written, with the library calls and parameters named in the plan/profile. Run section 10 scans and report to `.work/OPEN.md`. Never choose algorithms or parameters |
| L1 SCOUT | Haiku-class | Section 10 scans and read-only reports |
| L0 WORKER | Other agents (Antigravity, Cursor, Copilot, ...) | No edits to auth, crypto, secrets, CI or security config. If a task touches sensitive paths, say so in the branch notes |

1.1 Sensitive-path gate: every change touching sensitive paths (list in `.work/security/PROFILE.md`; defaults in section 14) is reviewed by L3 before it reaches main or production.
1.2 Production migrations that touch auth/crypto/user tables follow references/09-migrations.md plus the rules here.
1.3 Deviations: only L3 may deviate from a MUST rule, only with an entry in `.work/security/PROFILE.md` (rule ID, why, compensating control, date). Vision/legal choices (what personal data the product collects, retention) belong to the owner.
1.4 Secrets: never print, log, commit or paste secret values (keys, tokens, passwords, connection strings) in chat, files, reports or commit messages. Refer to them by name. A committed secret is compromised: tell L3/owner, rotate it, then clean up.

## 2. Which sections apply (facets)
| Facet | Trigger | Sections |
|---|---|---|
| F1 | Stores or verifies passwords | 4, 9 |
| F2 | Generates tokens, IDs, keys, IVs, salts, reset links | 5 |
| F3 | Stores sensitive data at rest (PII, payments, private content, secrets) | 3, 6, 7 |
| F4 | Holds keys, secrets, credentials | 7 |
| F5 | Public endpoints doing expensive work, auto-scaling, serverless, paid APIs | 8 |
| F6 | AI/LLM/agentic features | 8 |
| F7 | Legacy hashes or crypto to upgrade | 9 |
| F8 | Any web/API app | 11 [ext] |
Managed auth providers (hosted auth, platform-provided password handling): do not re-implement password storage. Record in the profile which provider owns it and check the provider's current documentation instead of sections 4 and 9. [ext]

## 3. Design principles
- G-1 Minimize storage of sensitive information. Do not store payment card data, ID numbers or critical personal data unless essential. Every stored item adds breach surface, financial loss and legal duty.
- G-2 Defense in depth. No single control (encrypted URL parameters, hidden IPs, one crypto layer) carries security. Every layer enforces access control; a breach of one layer must not expose the next.
- G-3 No single point of failure: stateless components for horizontal scaling, redundancy for critical services, bulkheads that stop failure or exhaustion spreading, degraded mode when third-party APIs fail or lag.
- G-4 Standard algorithms and maintained libraries only (NIST, IETF RFC, FIPS 140-3 reviewed). MUST NOT design custom ciphers, padding or "obfuscation" as protection.

## 4. Passwords (F1)
- PW-1 MUST NOT store passwords in plaintext, reversible encryption, or with MD5 / SHA-1 / plain SHA-256. Fast hashes let GPUs/ASICs try billions per second.
- PW-2 Algorithm order: Argon2id (first choice) > scrypt (fallback when no maintained Argon2 library) > PBKDF2 (only if FIPS 140 is mandatory) > bcrypt (legacy / second tier). bcrypt and PBKDF2 are CPU-only, not memory-hard.
- PW-3 Variant MUST be Argon2id. Not Argon2d on shared or multi-tenant cloud (cache-timing side channel). Argon2i is side-channel safe but weaker against GPUs.
- PW-4 Parameters MUST meet at least one profile below. Do not trust library defaults (often weak). Memory `m` is in KiB.
- PW-5 Salt: unique per password, at least 128-bit, from a CSPRNG; output tag 256-bit. Let the library generate it.
- PW-6 Store as a PHC string (`$argon2id$v=19$m=...,t=...,p=...$salt$hash`) in a column of at least VARCHAR(255), or add an `algorithm` column. The prefix tells the code which verifier to call.
- PW-7 Tune on hardware equivalent to production, not a laptop. Verify p95 hashing latency of 100-500 ms under load. Budget RAM as concurrent logins x `m`. Keep `p` modest: high `p` + high `m` + a login spike is a DoS vector.
- PW-8 Slow hashing only stops offline cracking. Login, signup and reset endpoints MUST also have rate limiting (per identity and per IP/edge) against online brute force and credential stuffing.
- PW-9 Review parameters at every audit; hardware gets cheaper. Use the library's needs-rehash check to upgrade parameters at login (e.g. argon2-cffi `check_needs_rehash`) [verify].
- PW-10 Compare digests in constant time (`crypto.timingSafeEqual` after a length check, or the library's verify). 
- PW-11 Node `crypto.scrypt` with N=131072, r=8 needs ~128 MiB; Node's default `maxmem` is 32 MiB, so it throws unless `maxmem` is raised explicitly (256 MiB is a safe cap).
- PW-12 FIPS-bound systems only: PBKDF2-HMAC-SHA256 at 600,000+ iterations, bcrypt work factor 10+ (72-byte input limit) [verify; not in the four guides]. Re-evaluate the FIPS requirement itself; Argon2id/scrypt are not yet in NIST CAVP/CMVP.

### Argon2id profiles
| Profile | Source | m (KiB) | t | p | Use |
|---|---|---|---|---|---|
| OWASP minimum | OWASP | 19,456 (~19 MiB) | 2 | 1 | Acceptable floor |
| OWASP strong | OWASP | 47,104 (~46 MiB) | 1 | 1 | Default choice |
| RFC 9106 low-memory | RFC 9106 s4 | 65,536 (64 MiB) | 3 | 4 | Constrained servers |
| RFC 9106 high-memory | RFC 9106 s4 | 2,097,152 (2 GiB) | 1 | 4 | Vault / password-manager style |
Salt 128-bit, tag 256-bit. OWASP also lists equal-strength combinations with lower memory and higher t (e.g. m=12,288 t=3; m=9,216 t=4; m=7,168 t=5; p=1) [verify; not in the four guides]. Lowering m to save RAM means raising t, which weakens GPU resistance; record it as a deviation.
scrypt fallback (OWASP): N=131072 (2^17), r=8, p=1; memory = 128 x r x N bytes = 128 MiB. N scales CPU and memory together in powers of two; Argon2id scales m, t, p independently.

### Capacity example (50 concurrent logins)
scrypt ~128 MiB each: about 6.25 GiB. Argon2id 19 MiB: about 0.93 GiB. Argon2id 46 MiB: about 2.25 GiB. (The guides round to 6.4 / 0.95 / 2.25 GiB.) Argon2id gives similar offline resistance with roughly 3-7x less memory.

### Algorithm decision
1. FIPS 140 mandatory? Yes: PBKDF2. No: next.
2. Maintained Argon2 library on the platform? Yes: Argon2id. No: next.
3. Native scrypt available? Yes: scrypt (N=2^17, r=8, p=1). No: add an Argon2id library, or bcrypt as last resort.
scrypt is not "insecure": years of attack pressure, no known break. But ASICs exist (Litecoin/Dogecoin miners), while no production-scale Argon2id cracking ASIC is known.

## 5. Randomness and identifiers (F2)
- RNG-1 MUST use a CSPRNG for keys, IVs/nonces, salts, session IDs, CSRF tokens, reset links, API keys. Ordinary PRNGs are fast and predictable.
- RNG-2 Unsafe -> safe:
| Language | Never | Use |
|---|---|---|
| C | rand(), random() | getrandom(2) |
| Java | Math.random(), StrictMath.random(), java.util.Random, SplittableRandom, ThreadLocalRandom | java.security.SecureRandom, UUID.randomUUID() |
| PHP | rand(), mt_rand(), lcg_value(), array_rand(), uniqid() | random_bytes(), random_int(), Random\Engine\Secure (8.2+) |
| .NET | Random() | System.Security.Cryptography.RandomNumberGenerator |
| Python | random module | secrets (token_bytes, choice) |
| Node.js | Math.random() | crypto.randomBytes, randomInt, randomUUID |
| Go | math/rand | crypto/rand |
| Rust | rand::prng::XorShiftRng | ChaChaRng / standard CSPRNGs |
- RNG-3 UUID v1 (timestamp + MAC) MUST NOT be a secret or token. UUID v4 is acceptable only if the runtime generates it from a CSPRNG (Node `crypto.randomUUID()`, Java `UUID.randomUUID()`); check the library.
- RNG-4 Password reset tokens: CSPRNG, single-use, expiring, delivered over a verified channel.

## 6. Data at rest and encryption (F3)
- ENC-1 Symmetric encryption MUST be AEAD: AES-GCM or AES-CCM. Key at least 128-bit; use 256-bit by default.
- ENC-2 CTR and CBC give no integrity. If forced to use them, add Encrypt-then-MAC (HMAC over the ciphertext). ECB MUST NOT be used: equal plaintext blocks leak patterns.
- ENC-3 Asymmetric: X25519/Curve25519 is key agreement, not bulk encryption; use HPKE (RFC 9180), with its authenticated mode when sender authentication is needed. RSA only for compatibility: at least 2048-bit with RSAES-OAEP (RFC 8017 s7.1). Never raw RSA, never "random bytes as padding".
- ENC-4 Envelope encryption: a unique AES-256-GCM DEK per resource/tenant encrypts data; a KEK held in KMS/HSM wraps the DEK with AES Key Wrap (RFC 3394 / 5649). The KEK never leaves KMS/HSM in plaintext.
- ENC-5 Bind context with AAD: tenant ID, object ID, format version, purpose, in the GCM AAD and the wrap package. This stops ciphertext relocation and cross-tenant swap attacks.
- ENC-6 Store together: ciphertext, tag, IV/nonce, wrapped DEK, AAD metadata. Zero the plaintext DEK in memory as soon as it is used.
- ENC-7 Keys and encrypted data MUST NOT share a system, row or config file. A SQL injection or directory traversal on the data store must not yield the keys. KEKs MUST NOT live in env variables (leak via phpinfo, /proc/self/environ), source code or Git.

Encrypt: generate DEK (CSPRNG) -> AES-256-GCM encrypt with AAD -> KMS wraps DEK -> store ciphertext + tag + IV + wrapped DEK + AAD -> wipe DEK.
Decrypt: read ciphertext + wrapped DEK -> KMS unwraps -> decrypt and verify tag/AAD -> wipe DEK.

| | DEK | KEK |
|---|---|---|
| Encrypts | Data | Only DEKs |
| Lives | App memory while in use; stored wrapped next to data | Only inside KMS/HSM |
| Rotation | Very often (per resource) | Rarely (policy, yearly) |
| If leaked | One object (small blast radius) | All wrapped DEKs (critical) |

## 7. Key management (F3, F4)
- KEY-1 KEKs live in a FIPS 140-2/140-3 Level 2-3 HSM or a managed KMS (AWS KMS, Azure Key Vault).
- KEY-2 Every key has a cryptoperiod (NIST SP 800-57 Part 1 Rev. 5). Rotate on schedule (KEK about yearly) and on suspected leak.
- KEY-3 AES-GCM with random 96-bit IVs: at most 2^32 encryptions per key (NIST SP 800-38D). Rotate before the limit; IV reuse destroys confidentiality and integrity.
- KEY-4 KEK rotation = re-wrap stored DEKs (unwrap with old KEK, wrap with new). Do not re-encrypt the data.
- KEY-5 Post-quantum: RSA and ECC (including Curve25519) fall to Shor's algorithm. ML-KEM (NIST FIPS 203) is a KEM; it does not replace AES-256 for bulk encryption. Plan hybrid (classical + ML-KEM) for long-lived confidentiality and KEK protection.
- KEY-6 Per-tenant or per-resource DEKs keep a leak from exposing everything.

## 8. DoS, Denial of Wallet, AI cost abuse (F5, F6)
DoW goal: keep the system alive while a metered service bleeds money. Three ingredients: input cheap for the attacker but expensive for you (hashing, vector search, LLM call), cache bypass through unique inputs, and elasticity (auto-scaling, per-call serverless).
- DOS-1 Cheap validation first (format, auth headers, size, limits) before any expensive step (hashing, DB, search, LLM).
- DOS-2 Rate limit per identity (user, session, API key), layered with IP/ASN/geo at the edge. IP-only limits fail against residential proxies and botnets.
- DOS-3 Filter at CDN/WAF/edge. Slow-HTTP protection: minimum data rate and absolute connection timeout (e.g. Apache requestReadTimeout).
- DOS-4 Hard spend caps on every metered cloud service and external API. Spend-velocity alerts (per minute/hour), not just monthly budgets. Circuit breakers / kill switches that stop expensive flows: prefer going down over a runaway bill. For auth services, throttle at CPU/RAM above 80%.
- DOS-5 Anonymous users never reach metered expensive functions directly.
- DOS-6 Pre-checks for requests that will fail (e.g. unknown usernames) before they hit the DB and Argon2id.
- DOS-7 GraphQL: query depth and complexity limits.
- DOS-8 Graceful degradation: switch off non-critical features, move long work to async jobs, isolate components with bulkheads.
- DOS-9 OWASP LLM10:2025 Unbounded Consumption: cap input, output and context size and token/API spend per request and per identity.
- DOS-10 OWASP LLM06:2025 Excessive Agency: hard caps on steps, tool calls, recursion depth, retries and delegation in agent workflows. One prompt can fan out into dozens of paid calls; no unbounded loops, no infinite retries.

## 9. Migrating legacy hashes (F1, F7): verify-then-rehash
- MIG-1 Do not bulk-convert (no plaintext available) and do not force mass password resets (user loss).
- MIG-2 Steps: (1) add the Argon2id library next to the legacy verifier; (2) tag records via PHC prefix or an `algorithm` column; (3) at login verify with the algorithm the record names; (4) on success, rehash the plaintext with the chosen Argon2id profile and overwrite the record; (5) log algorithm per login and chart the converted share; (6) set a 6-12 month window; (7) remove legacy libraries and columns when none remain.
- MIG-3 Tail accounts after the window: revoke their sessions/JWTs, set `password_reset_required = true`, send CSPRNG single-use reset tokens over a verified channel at first access.
- MIG-4 Post-migration checks: params meet an OWASP profile; unique CSPRNG salt (>=128-bit); Argon2id not Argon2d; p95 latency in SLA on prod-equivalent hardware; legacy dependencies removed.
- MIG-5 Schema changes for this go through the project's production migration protocol.

## 10. Red-flag scan (hints for L1/L2; confirm by reading code)
- Weak password hashing: `md5(`, `sha1(`, `createHash('md5'|'sha1'|'sha256')` near `password|passwd|pwd`.
- Non-CSPRNG: `Math.random`, `random.random`, `rand(`, `mt_rand`, `uniqid`, `java.util.Random`, `math/rand`, `new Random(`.
- ECB / no padding: `ECB`, `NoPadding`, RSA encryption that is not OAEP.
- UUID v1: `uuid.v1`, `uuid1(`.
- scrypt without `maxmem`; `PasswordHasher()` or `argon2.hash(` with no explicit parameters; Argon2d type.
- Committed secrets: `git ls-files | grep -E '^\.env'`, `BEGIN .* PRIVATE KEY`, `API_KEY=`, `SECRET`, long high-entropy literals. Report location only, never the value.
- Custom crypto: homemade cipher/XOR/obfuscation modules.
- Cost abuse: loops around LLM/tool calls without a max; retries without a cap; LLM calls without `max_tokens`; public routes calling paid APIs; login/signup/reset/LLM routes without rate limiting.

## 11. Gaps outside the four guides [ext]
A "comprehensive" audit must also cover these, or state that it did not:
- EXT-1 Injection and output handling: parameterized queries, output encoding (SQLi, XSS), input validation.
- EXT-2 Sessions: expiry, cookie flags (HttpOnly, Secure, SameSite), CSRF protection, MFA availability.
- EXT-3 Authorization: object-level checks on every route; database row-level security enabled with policies (e.g. Supabase RLS); service-role/admin keys never reach the client bundle.
- EXT-4 Supply chain: lockfiles, dependency audit, unused packages removed.
- EXT-5 Secret hygiene in hosting and CI: env var scoping per environment, no secrets in client bundles (public-prefixed vars), logs or build output.
- EXT-6 Logging: no passwords, tokens or personal data in logs; auth events logged and alertable.
- EXT-7 Transport and headers: HTTPS only, HSTS, CSP.
- EXT-8 Backups: exist and restore tested.
- EXT-9 Privacy and legal (KVKK/GDPR, retention): owner decision; flag, do not decide.
- EXT-10 AI tooling: prompt injection, tool permission scoping, untrusted content treated as data (extends DOS-10).

## 12. Audit protocol (L3 at high effort)
1. Read `.work/security/PROFILE.md`. If missing, create it from section 14 by detecting facets.
2. Scope: list applicable facets; mark others N/A with a reason.
3. Evidence: delegate greps and bulk reads to scout; run section 10 scans; read-only checks of live config via platform tools where connected (e.g. database advisors, env var names without values, spend caps, rate-limit settings). Never print secret values.
4. Re-verify every `[verify]` number and the parameter table against the current OWASP Password Storage Cheat Sheet, NIST SP 800-57/800-38D and the RFCs (web). Update this file's project overlay, not the rule text, unless the owner asks.
5. Evaluate each applicable rule ID: PASS / FAIL / PARTIAL / N-A / UNKNOWN, with file:line or config evidence.
6. Severity: Critical = exploitable now or data/keys/secrets already exposed (weak password hashing, committed secrets, no cap on a costly public endpoint with auto-scaling). High = likely exploitable with moderate effort. Medium = weakens defense in depth. Low = hygiene. Info = note.
7. Fix: Critical and High are fixed by L3 immediately or turned into `.work/PLAN.md` steps the same session. Medium and Low go to `.work/PLAN.md` or `.work/OPEN.md`. Rotate any leaked secret first.
8. Write `.work/security/audit-YYYY-MM-DD.md` (max 2 pages: scope, results by rule ID, findings by severity, fixes made, open items). Update `.work/security/AUDIT.md`.
9. Tell the owner in their language and in plain words (`references/12-owner-layer.md` §4), max 10 lines: counts per severity, what was fixed, what needs an owner (vision/legal) decision.

## 13. Reminder protocol (all levels)
At session start read `.work/security/AUDIT.md` (missing = never audited). Remind once, in one line in the owner's language, if any holds:
- R1: `last_audit` is older than `cadence_days` (default 90) or never.
- R2: commits touched sensitive paths since `last_audit` and the last audit is older than 30 days (`git log --since=<last_audit> --name-only -- <paths>`).
- R3: `last_param_review` is older than 365 days.
- R4: this session added a public endpoint, a paid API/LLM integration, an auth change or new storage of personal data (say it when the task ends).
Line, in plain words: `The security check is overdue (last one: <date>). Want me to run one now? It takes a stronger model about <time>.`
Rules: at most once per session; never interrupt a task; skip if the owner deferred it this session; reminding is not auditing; the owner decides.

## 14. Adopting this file in a project (L3)
This file ships inside the northstar skill and is not copied elsewhere; the project copy lives at `.agents/skills/northstar/security/SECURITY-REFERENCE.md`.
1. Create `.work/security/PROFILE.md` and `.work/security/AUDIT.md` from `templates/work/security/` in the skill.
2. Fill the profile from discovery: tier (references/03-security.md §4), facets and where they live in the code, platform notes, chosen parameters (record what exists, not what you wish existed), sensitive paths adapted to the real directories.
3. `AGENTS.md` carries the short Security section from `templates/AGENTS.md`.
Default sensitive paths (adapt per project): auth/login/session/password code, crypto/encryption/KMS code, middleware and proxies, database migrations and RLS policies touching user/auth tables, env/config and CI workflows, webhook and payment code, routes calling paid or LLM APIs.

## 15. Owner prompts (paste into a session with the strongest model, effort high; the agent replies in the owner's language)
Full audit:
> Read security/SECURITY-REFERENCE.md in the skill (sections 0, 1, 12). Run a full security audit of this project: create or update `.work/security/PROFILE.md`, assess every applicable rule ID with evidence, cover the [ext] gaps in section 11, write the report under `.work/security/` and update `.work/security/AUDIT.md`. Fix critical and high findings yourself. Never write secret values. Give me a summary of at most 10 lines.

Focused audit:
> Using the procedure in SECURITY-REFERENCE.md section 12, audit only <F1 passwords / F3-F4 encryption and keys / F5-F6 cost and AI abuse>.

After a change:
> Check the security impact of the recent changes against SECURITY-REFERENCE.md section 10 and the related sections, and report the findings.

Parameter review:
> Verify the [verify] numbers in sections 4 and 7 against current OWASP, NIST and RFC sources, then update `.work/security/PROFILE.md` and `last_param_review`.

## 16. Source notes and known caveats
- Two guide code samples (Argon2 migration guide's Node example, developer guide's Node scrypt example) omit `maxmem` and would throw on Node (PW-11). The other two guides set it.
- Guides disagree slightly on UUID v4: one says "mandatory", another says safe only when CSPRNG-backed. RNG-3 follows the stricter, more precise version.
- Memory totals in the guides are rounded (6.4 / 0.95 GiB); exact values are in section 4.
- The guides label OWASP values "2026". They match the OWASP Password Storage Cheat Sheet values known to the author of this file; confirm at audit time (section 12, step 4).
- The guides are silent on web-app basics (injection, sessions, authorization, supply chain). Section 11 fills that gap and is marked [ext].
