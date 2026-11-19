# Stack: Vite + React single-page app

For client-only apps (PWA, local-first tools). Copy the project-relevant lines into `AGENTS.md` at install.

## Architecture
- `src/` split by feature, not by file type: `src/features/<name>/` with components, hooks and logic together; `src/shared/` for UI primitives and utilities; `src/lib/` for storage and platform adapters.
- State: local component state first; a small store (zustand) for cross-feature state; derived values computed, not stored.
- Persistence on the device behind one adapter: `localStorage` for small preferences, IndexedDB for anything large or structured. Every read is validated (schema, version field) because stored data outlives code versions; write a migration function when the shape changes.
- No secrets in a client-only app. Anything that needs a key goes through a server or edge function.

## Performance
- Route-level code splitting with `React.lazy`; heavy libraries loaded on demand.
- Bundle budget checked in CI (`vite build` report or `rollup-plugin-visualizer` once per phase).
- Animations with CSS or the Web Animations API on `transform`/`opacity`; motion libraries only when the design skill calls for them.
- Long lists virtualized; expensive work in a Web Worker.

## Security
- Usually tier T0 or T1. Content Security Policy via the host's headers. Validate anything imported from files or URLs.
- Service worker caches only public assets; never cache responses that contain personal data.

## Gates
- typecheck: `npx tsc --noEmit` · lint: `npx eslint <files>` · test: `npx vitest run <file>` · build: `npx vite build`
