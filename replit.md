# Willey's World

A French-language children's educational app for ages 3–12, with lessons, exercises, mini-games, stories, and a parent dashboard. "Apprendre, Jouer, Réussir !"

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/school-home-willey run dev` — run the frontend (port 22205, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Wouter + TanStack Query + shadcn/ui + Tailwind + Nunito font
- API: Express 5 + Drizzle ORM + PostgreSQL
- Validation: Zod (`zod/v4` in schema lib, plain `zod` in api-server routes)
- API codegen: Orval (from OpenAPI spec) → `lib/api-client-react`
- Build: esbuild (CJS bundle for server)

## Where things live

- `lib/db/src/schema/` — 10 DB schema files (parents, children, subjects, lessons, exercises, progress, games, stories, missions, badges)
- `lib/api-spec/openapi.yaml` — 1150-line OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — generated React Query hooks + Zod schemas (do not edit)
- `artifacts/api-server/src/routes/` — 11 route files (auth, children, subjects, lessons, exercises, progress, games, rewards, stories, dashboard, index)
- `artifacts/school-home-willey/src/pages/` — 17 page components
- `artifacts/school-home-willey/public/logo.jpg` — app logo

## Architecture decisions

- **Auth**: Custom in-memory `tokenStore` Map with SHA-256 password hashing (salt: `school4willey`). Bearer token in `Authorization` header. Token getter registered via `setAuthTokenGetter` in `auth-context.tsx` so every API call automatically sends the token.
- **Child context**: Uses a local `Child` interface (not generated type) to avoid circular dependencies.
- **API sub-path exports**: `lib/api-client-react/package.json` exports `./src/generated/api` and `./src/generated/api.schemas` in addition to `.` so pages can import query key helpers from the deep path.
- **Lesson exercises**: Embedded in `GET /lessons/:lessonId` response — no separate `/exercises` sub-route needed for the lesson play flow.
- **Seeded data**: 8 subjects, 19 lessons, 13 exercises, 6 games, 5 stories, 8 badges loaded via SQL.

## Product

- Splash screen → language picker (FR/EN/DE-CH) → welcome → register/login
- Parent creates child profiles (name, age 2–12, avatar type, color, learning level)
- Child home: subject hub, lesson intro → lesson play with exercises (confetti + speech synthesis on completion)
- Daily missions auto-created per child; progress tracked with XP, stars, streak
- Parent dashboard: child summaries, activity reports, settings
- Games hub, stories library, rewards/badges screen

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- The API server uses plain `zod` (not `zod/v4`) in route files — intentional.
- `register` expects field `name` (not `parentName`); child create expects `age` (number 2–12, not `ageGroup`).
- `tokenStore` is in-memory — tokens are lost on API server restart (users need to re-login).
- Dashboard uses path param: `GET /api/dashboard/:childId`, not query string.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
