# Insurance App

Cloudflare-based insurance app with TanStack Start frontend, native Cloudflare Workers API, and Cloudflare Workflows for async processing.

## Architecture

| Package         | Purpose                               | Platform                 |
| --------------- | ------------------------------------- | ------------------------ |
| `packages/app`  | TanStack Start React frontend         | Cloudflare Worker (Vite) |
| `packages/api`  | Native Workers fetch API + Workflows  | Cloudflare Worker        |
| `packages/data` | Drizzle ORM schema + D1 repositories  | Shared package           |

**Data flow**: `app` → `api` → D1 database + Cloudflare Workflow (`issuance-policy-workflow`)

## Toolchain

- **Package manager**: Bun (monorepo root)
- **Runtime**: Cloudflare Workers (`nodejs_compat` flag)
- **Database**: Cloudflare D1 (SQLite) via Drizzle ORM
- **Frontend**: TanStack Start + React + Tailwind CSS + **Vite** (not Bun.serve)
- **Async processing**: Cloudflare Workflows (`PolicyIssuanceWorkflow`)
- **Testing**: Vitest (packages/app only)
- **Linting**: Biome (api + data packages)

## Essential Commands

```bash
# Root - install all dependencies
bun install

# Development (run in separate terminals)
cd packages/app && bun --bun run dev      # Vite dev server on :3000
cd packages/api && bun run dev            # Wrangler dev for API

# Database (from packages/data)
bun run db:generate    # Generate Drizzle migrations
bun run db:push        # Push schema to D1 (requires env vars)
bun run db:studio      # Drizzle Studio GUI

# Type generation (after wrangler.jsonc changes)
bun run cf-typegen     # Generate Cloudflare types

# Testing
cd packages/app && bun --bun run test     # Vitest

# Linting
cd packages/api && bun run lint
cd packages/data && bun run lint

# Deployment
cd packages/app && bun run deploy
cd packages/api && bun run deploy
```

## Key Conventions

- **D1 Database**: Binding name varies - `db` (app), `insurance_db` (api)
- **Workspace imports**: `@insurance-app/data` for shared data package
- **Routes**: TanStack Router with file-based routing in `packages/app/src/routes/`
- **Schema workflow**: Edit `packages/data/src/schema.ts` → `db:generate` → `db:push`
- **Cloudflare Workflows**: Defined in `packages/api/src/index.ts` via `PolicyIssuanceWorkflow` class

## Environment Setup

`packages/data` requires these env vars for Drizzle operations:

```
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_DATABASE_ID=
CLOUDFLARE_D1_TOKEN=
```

Copy from `packages/data/.env.example`.

## Important Notes

- **packages/app uses Vite**, not Bun.serve (despite CLAUDE.md suggestions)
- **No separate queue worker** - uses Cloudflare Workflows instead
- **Queue producer exists** in API (`insurance-policy` queue) but no consumer currently implemented
- API has AI binding, R2 bucket, and Workflow bindings configured in `wrangler.jsonc`
