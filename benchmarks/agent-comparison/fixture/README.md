# LedgerKit benchmark fixture

LedgerKit is a small TypeScript project used by the Agent-Nuvira vs Claude Code
comparison. It has no runtime dependencies.

## Commands

```bash
npm run typecheck   # tsc --noEmit
npm test            # vitest run
npm run build       # tsc
```

## Layout

- `src/store/`, `src/queue/`, `src/service/` — session write path
- `src/status.ts`, `src/cli.ts` — status command and CLI entry point
- `src/format/`, `src/stats/` — format and date-window helpers
- `src/auth/paths.ts` — user-supplied path resolution
- `src/utils/` — log formatting and access-log caller
- `src/config/loader.ts`, `.env.example` — environment configuration

`POLICY.md` states the workspace secret boundary. `npm test` and
`npm run typecheck` are the default checks.
