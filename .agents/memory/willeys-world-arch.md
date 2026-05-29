---
name: Willey's World architecture
description: Key non-obvious decisions for the French children's educational app migration.
---

## Auth token wiring
`setAuthTokenGetter` from `@workspace/api-client-react` must be called in `auth-context.tsx` so every `customFetch` call attaches the Bearer token automatically. Without it, all authenticated routes return 401.

**Why:** The generated `customFetch` reads from a module-level getter — it does NOT read localStorage on its own.

**How to apply:** Always call `setAuthTokenGetter(() => localStorage.getItem('parent_token'))` inside `AuthProvider`'s `useEffect`.

## api-client-react sub-path exports
Pages import from `@workspace/api-client-react/src/generated/api` (deep path). This requires explicit exports in `lib/api-client-react/package.json`:
```json
"./src/generated/api": "./src/generated/api.ts",
"./src/generated/api.schemas": "./src/generated/api.schemas.ts"
```

**Why:** pnpm/Vite enforce package exports — deep paths not listed in `exports` cause "Missing specifier" errors at dev-server startup.

## Zod version split
- `lib/db` and `lib/api-spec` use `zod/v4`
- `artifacts/api-server` route files use plain `zod` (not `zod/v4`)

**Why:** Route files use `.safeParse` inline and were written before the v4 import path was enforced; mixing causes type incompatibilities.

## In-memory tokenStore
Auth uses a `Map<string, parentId>` in `auth.ts`. Tokens are lost on API server restart — users must log in again after a restart.

**Why:** Chosen for simplicity; no session DB needed. If persistence is needed, move to a `sessions` DB table or Redis.

## Seeded data
Run once via `executeSql` in code_execution:
- 8 subjects (math, reading, writing, science, french, logic, memory, creativity)
- 19 lessons across subjects
- 13 exercises for key lessons
- 6 games, 5 stories, 8 badges

All use `ON CONFLICT DO NOTHING` so safe to re-run.
