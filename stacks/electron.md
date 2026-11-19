# Stack: Electron desktop app (electron-vite)

Copy the project-relevant lines into `AGENTS.md` at install.

## Architecture
- Three processes, three folders: `src/main` (Node, OS access, secrets, network to paid APIs), `src/preload` (the only bridge), `src/renderer` (UI, no Node).
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` on every window. The preload exposes a small typed API through `contextBridge`; never expose `ipcRenderer` or Node modules directly.
- Every IPC channel has a schema-validated payload on the main side; the renderer is treated as untrusted input.
- Provider or engine code (LLM clients, file processing) lives in main-process modules behind one interface per concern.

## Security
- API keys entered by the user are stored with `safeStorage` (OS keychain encryption), never in plain JSON, logs or the renderer.
- Load only local files or an allow-listed origin; block `window.open` and navigation to unknown origins (`setWindowOpenHandler`, `will-navigate`).
- CSP in the renderer HTML. No `eval`, no remote code.
- Auto-update only from signed releases on a known feed.
- Paid API calls: per-request token caps and a visible cost estimate before sending when the user pays.

## Performance
- Keep the main process free of heavy synchronous work; use worker threads or child processes.
- Lazy-load renderer routes; keep the startup window light and show content before background tasks finish.

## Gates
- typecheck: `npx tsc --noEmit -p tsconfig.node.json` and `-p tsconfig.web.json` · lint: `npx eslint <files>` · build: `npm run build` (packaging with electron-builder runs in CI or on request; it is slow).

## Releases
- Release notes and the changelog follow the showcase voice (`references/05-writing-voice.md`).
