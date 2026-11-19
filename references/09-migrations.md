# 09 Database migrations

Applies to any project with a database. Projects without one write "No database" in `AGENTS.md` and skip this file; adding a database is an owner decision.

## 1. Rules

- Schema changes are new, timestamped migration files (`supabase/migrations/YYYYMMDDHHMMSS_name.sql` or the stack equivalent). Never edit a migration that has been applied; add a new one.
- Every new table in an exposed schema gets row-level security enabled in the same migration, explicit `GRANT`/`REVOKE`, and policies, or a comment that it is service-role only (default deny).
- Only L3 writes, reviews and applies migrations to production. Other levels may draft SQL into `.work/OPEN.md`.
- Never run DDL through ad-hoc SQL consoles or `execute_sql`-style tools; use the platform's migration path.

## 2. Pre-flight (all of it, no owner approval needed)

1. Read the live schema first (list tables and applied migrations). Never migrate from memory.
2. Review the SQL: correctness, ordering, idempotency, locks and long transactions, RLS and grants, indexes for new query paths, data loss.
3. Test on a branch, shadow or local database when the platform offers one.
4. Destructive or lossy steps (`DROP`, `TRUNCATE`, `DELETE`/`UPDATE` without a narrow `WHERE`, narrowing a column type, revoking an existing grant): record exact objects and affected row counts from a read-only count, dependents checked (foreign keys, views, policies, code and tests), and a recovery path that exists before applying (backup table from an earlier migration, or a confirmed platform backup). Put the destructive statement alone in its own migration. Prefer two steps: archive or rename first, drop in a later migration after the app ran cleanly.
5. Write a rollback or forward-fix note in `.work/DECISIONS.md`, with the file name and its hash (`git hash-object <file>`). Any edit after the review voids it.

## 3. Apply and after

- When pre-flight passes, apply to production through the platform's migration tool.
- Afterwards: confirm the migration is listed, run the platform's security and performance advisors, fix new findings, log measured results, commit.
- Any failure: stop, do not retry blindly, write `.work/OPEN.md`, report.

## 4. Forbidden without an explicit owner order in the current conversation

Deleting a database, deleting a database or hosting project, creating a new project (database or hosting). Data and content changes that are not schema (seed rows, editorial data) need an owner go-ahead. Unsure whether something falls here: treat it as forbidden.
