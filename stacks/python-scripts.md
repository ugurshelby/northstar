# Stack: Python scripts, scrapers and data tools

Copy the project-relevant lines into `AGENTS.md` at install.

## Architecture
- A package, not loose scripts: `src/<package>/` with modules per source or task, a thin CLI entry (`__main__.py` or `typer`/`argparse`), `tests/`.
- Dependencies pinned in `pyproject.toml` with a lockfile (`uv` or `pip-tools`); a virtual environment per project, ignored by git.
- Configuration from environment variables through one settings object (`pydantic-settings`), validated at start.
- Output data goes to an ignored `output/` (or `data/`) folder, never committed unless it is a deliberate fixture.

## Scraping rules
- Respect `robots.txt` and site terms; identify with a neutral client name, never the owner's personal email.
- Rate limit every host, retry with backoff and a cap, set timeouts on every request.
- Parse with schemas; a layout change should fail loudly, not write bad data.
- Cookies, session files and HAR captures are secrets: ignored, never logged.

## Security
- Usually tier T0 or T1. Treat downloaded files as untrusted: separate directory, no execution, run interpreters with `-I` when reading them.
- No credentials in code or notebooks; notebooks with outputs containing personal data are kitchen files.

## Gates
- lint and format: `ruff check` and `ruff format --check` · types: `mypy` or `pyright` on `src/` · tests: `pytest -q <file>`.
