# Security checklist: "do we have this gap?"

A reminder list of the gaps that show up most often in fast-moving projects, especially ones built with a lot of generated code. Use it when a feature lands (new endpoint, new integration, new data type, new AI call) and during periodic reviews. It points to rule IDs in `SECURITY-REFERENCE.md`; it is not an authority by itself.

Each item: what the problem is, how to check, why it matters. Record the result per project in `.work/security/PROFILE.md` (a dated snapshot, updated by hand when the code changes).

## 1. Secrets in code or history (1.4, EXT-5)

- **What:** API keys, passwords or tokens hard-coded, or leaked into a commit.
- **Check:** ignore rules cover `.env*`; `git ls-files | grep -E '(^|/)\.env'` prints only `.env.example`; pattern scan:
  `git grep -nE "sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|sk_live_[A-Za-z0-9]+|-----BEGIN [A-Z ]*PRIVATE KEY-----"`
- **If found:** revoke at the provider first, then remove. Deleting from the code or adding an ignore rule does not clean history.
- **Why:** a committed secret is compromised the moment it is pushed.

## 2. IDOR / BOLA: reading other users' data (EXT-3)

- **What:** a route or RPC takes a user or object ID as a parameter and does not check that the caller owns it.
- **Check:** every handler or database function that takes `user_id`/`owner_id`/object IDs either compares them with the authenticated identity (`auth.uid()`, session user) or does not take them at all. For Supabase `SECURITY DEFINER` functions:
  ```sql
  select p.proname, pg_get_functiondef(p.oid)
  from pg_proc p
  where p.pronamespace = 'public'::regnamespace and p.prosecdef;
  ```
- **Exception:** functions built to show public profile data to visitors are allowed to take any ID. The question is whether they return private data (messages, email, internal settings) or data that is public by design.
- **Why:** the most common real-world data leak in multi-user apps.

## 3. Over-fetching (G-1, EXT-3)

- **What:** queries use `select *` and send fields the UI does not need (email, role, internal IDs) to the client.
- **Check:** grep for `select('*')`, `select *`, ORM calls without a field list on tables with personal data; responses of public routes.
- **Why:** data that never leaves the server cannot leak.

## 4. Stored XSS (EXT-1)

- **What:** user input rendered as HTML.
- **Check:** `git grep -n "dangerouslySetInnerHTML\|innerHTML\|v-html"`. Each hit must render only trusted, self-generated content, escaped for its context (for JSON-LD, escape `<`, `>`, `&`).
- **Why:** one stored payload runs in every visitor's session.

## 5. SSRF (EXT-1)

- **What:** the server fetches a URL that the user controls, which can reach internal addresses (`127.0.0.1`, `10.0.0.0/8`, `192.168.0.0/16`, cloud metadata `169.254.169.254`).
- **Check:** server-side `fetch`/HTTP calls; the host must be a constant or a whitelisted path, never taken from the request. Recheck whenever an "import from URL" style feature is added.
- **Why:** turns the server into a proxy into your own infrastructure.

## 6. CORS misconfiguration (EXT-7)

- **What:** `Access-Control-Allow-Origin: *` together with credentials, or reflecting any origin.
- **Check:** `git grep -n "Access-Control-Allow-Origin"`; framework CORS config.
- **Why:** lets any site call the API with the user's cookies.

## 7. Token lifetime and refresh (EXT-2, RNG-4)

- **What:** long-lived access tokens, refresh tokens without rotation or reuse detection, reset links that do not expire.
- **Check:** if auth is delegated to a managed provider, record that and check its settings (including leaked-password protection when offered). For third-party OAuth tokens the app stores, check refresh-on-demand and expiry handling.
- **Why:** a stolen long-lived token is a permanent account takeover.

## 8. Row-level security (EXT-3)

- **What:** a table in an exposed schema has RLS off, or a policy like `USING (true)` on private data.
- **Check:** the platform's security advisor (Supabase: `get_advisors` with type `security`). "RLS enabled, no policy" on internal tables used only by the service role is default-deny and correct; it becomes a task only when a client needs access.
- **Rule for new migrations:** every `CREATE TABLE` in an exposed schema is followed by `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` and explicit grants (`references/09-migrations.md`).
- **Why:** without RLS, the public anon key reads and writes the table directly.

## 9. Cost abuse on paid or expensive endpoints (DOS-1..DOS-10)

- **What:** public or lightly protected routes that call LLMs, paid APIs, image processing or heavy queries without limits.
- **Check:** per-identity rate limits, daily spend caps, `max_tokens` on every LLM call, capped retries and agent loops, cheap validation before the expensive step.
- **Why:** an attacker does not need to break in to cost you money.

## 10. Prompt injection in AI features (EXT-10)

- **What:** scraped pages, user uploads or third-party text fed to a model that can call tools or whose output is stored or executed.
- **Check:** untrusted text is clearly separated and treated as data; model output is validated against a schema before use; tools available to the model are scoped to the minimum.
- **Why:** the model follows instructions hidden in the content it reads.

## Not a security item

Generic "AI-looking" design (default purple gradients, fake testimonials, template bento grids) is a product quality risk, handled by the project design skill (`references/08-design.md`), not by this list.
