# Insurance App

A cloud-native insurance policy management system built on Cloudflare's edge infrastructure. This application enables policy creation, management, and automated processing workflows using modern web technologies.

## Overview

This monorepo contains a full-stack insurance application with:

- **Frontend**: React-based SPA with TanStack Start for server-side rendering
- **API**: Native Cloudflare Workers fetch API with TypeScript
- **Database**: Cloudflare D1 (SQLite) with Drizzle ORM
- **Async Processing**: Cloudflare Workflows for policy issuance automation
- **Storage**: Cloudflare R2 for document storage
- **AI Integration**: Cloudflare AI bindings for intelligent processing

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   packages/app  │────▶│  packages/api   │────▶│   Cloudflare    │
│  (TanStack Start│     │  (Native        │     │      D1         │
│   + React)      │     │   Workers API)  │     │   (SQLite)      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │ Cloudflare      │
                        │ Workflow        │
                        │ (Async Policy   │
                        │  Processing)    │
                        └─────────────────┘
```

| Package         | Purpose                                    | Platform                 |
| --------------- | ------------------------------------------ | ------------------------ |
| `packages/app`  | React frontend with TanStack Router        | Cloudflare Worker (Vite) |
| `packages/api`  | Native Workers API with workflow handlers  | Cloudflare Worker        |
| `packages/data` | Shared Drizzle ORM schema and repositories | Shared package           |

## Prerequisites

- [Bun](https://bun.sh/) (package manager and runtime)
- Cloudflare account with:
  - D1 database
  - R2 bucket (for documents)
  - Workers & Workflows enabled

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd insurance-app
bun install
```

### 2. Environment Setup

Create `.env` file in `packages/data/` with your Cloudflare credentials:

```bash
cd packages/data
cp .env.example .env
```

Edit `.env` and add:

```
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_DATABASE_ID=your_database_id
CLOUDFLARE_D1_TOKEN=your_d1_token
```

### 3. Database Setup

```bash
cd packages/data
bun run db:generate   # Generate migrations
bun run db:push       # Push schema to D1
```

### 4. Start Development Servers

Run these commands in separate terminals:

**Terminal 1 - Frontend:**

```bash
cd packages/app
bun --bun run dev
```

Frontend will be available at `http://localhost:3000`

**Terminal 2 - API:**

```bash
cd packages/api
bun run dev
```

## Development Workflow

### Database Changes

When modifying the database schema:

1. Edit `packages/data/src/schema.ts`
2. Run `bun run db:generate` to create migrations
3. Run `bun run db:push` to apply changes to D1
4. Run `bun run cf-typegen` in affected packages to update types

### Adding API Endpoints

API routes are defined in `packages/api/src/index.ts` using native Cloudflare Workers fetch handlers with Zod for request validation.

Example:

```typescript
export default {
  async fetch(request: Request, env: CloudflareBindings): Promise<Response> {
    const body = await request.json();
    // Validation with Zod
    const result = await policySchema.safeParseAsync(body);
    if (!result.success) {
      return new Response(JSON.stringify(result.error), { status: 400 });
    }
    // Business logic
    return new Response(JSON.stringify({ policyId: "..." }), { status: 201 });
  },
} satisfies ExportedHandler<CloudflareBindings>;
```

### Adding Frontend Routes

Routes are file-based using TanStack Router. Create files in `packages/app/src/routes/`:

- `index.tsx` - Home page
- `policies.tsx` - Policies list
- `policies/$policyId.tsx` - Single policy detail

## Available Scripts

### Root Level

```bash
bun install              # Install all dependencies
```

### packages/app

```bash
bun --bun run dev        # Start Vite dev server
bun --bun run test       # Run Vitest tests
bun run build            # Build for production
bun run deploy           # Deploy to Cloudflare
```

### packages/api

```bash
bun run dev              # Start Wrangler dev server
bun run deploy           # Deploy to Cloudflare
bun run lint             # Run Biome linter
bun run lint:fix         # Fix linting issues
```

### packages/data

```bash
bun run db:generate      # Generate Drizzle migrations
bun run db:push          # Push schema to D1
bun run db:studio        # Open Drizzle Studio GUI
bun run lint             # Run Biome linter
```

## Project Structure

```
insurance-app/
├── packages/
│   ├── app/                 # Frontend application
│   │   ├── src/
│   │   │   ├── routes/      # TanStack Router file-based routes
│   │   │   ├── components/  # React components
│   │   │   └── router.tsx   # Router configuration
│   │   ├── vite.config.ts   # Vite configuration
│   │   └── wrangler.jsonc   # Cloudflare Worker config
│   │
│   ├── api/                 # Backend API
│   │   ├── src/
│   │   │   ├── index.ts     # Workers fetch handler + Workflows
│   │   │   ├── workflow.ts  # PolicyIssuanceWorkflow class
│   │   │   ├── create-policy.usecase.ts
│   │   │   └── request.schema.ts
│   │   └── wrangler.jsonc   # Cloudflare bindings config
│   │
│   └── data/                # Shared data layer
│       ├── src/
│       │   ├── schema.ts    # Drizzle ORM schema
│       │   ├── db.ts        # Database connection
│       │   ├── repositories/# Data access layer
│       │   └── index.ts     # Package exports
│       ├── migrations/      # Drizzle migrations
│       └── drizzle.config.ts
│
└── package.json             # Root workspace configuration
```

## Cloudflare Bindings

The application uses several Cloudflare platform features:

### API Package (`packages/api/wrangler.jsonc`)

- **D1 Database**: `insurance_db` - Policy and insured data
- **Workflow**: `issuance_workflow` - Async policy processing
- **Queue**: `insurance_queue` - Message queue (producer only)
- **R2 Bucket**: `bucket` - Document storage
- **AI**: `ai` - AI inference binding

### App Package (`packages/app/wrangler.jsonc`)

- **D1 Database**: `db` - Same database, different binding name

## Testing

Run tests in the app package:

```bash
cd packages/app
bun --bun run test
```

Tests use Vitest with React Testing Library.

## Deployment

Deploy each package separately:

```bash
# Deploy API first
cd packages/api
bun run deploy

# Then deploy frontend
cd packages/app
bun run deploy
```

## Key Features

- **Policy Management**: Create and manage insurance policies with coverage details
- **Automated Workflows**: Cloudflare Workflows handle policy issuance asynchronously
- **Document Storage**: R2 integration for PDF generation and storage
- **AI Integration**: Ready for AI-powered risk assessment and document analysis
- **Type Safety**: Full TypeScript support with generated Cloudflare types

## Technology Stack

- **Frontend**: React 19, TanStack Start, TanStack Router, Tailwind CSS 4
- **Backend**: Native Cloudflare Workers (fetch API)
- **Database**: Drizzle ORM, Cloudflare D1 (SQLite)
- **Validation**: Zod
- **Testing**: Vitest, React Testing Library
- **Linting**: Biome
- **Package Manager**: Bun

## Contributing

1. Create a new branch for your feature
2. Make your changes
3. Run linting: `bun run lint` (in api or data packages)
4. Test your changes
5. Submit a pull request

## Resources

- [TanStack Start Documentation](https://tanstack.com/start)
- [TanStack Router Documentation](https://tanstack.com/router)
- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [Cloudflare Workers Documentation](https://developers.cloudflare.com/workers/)
- [Cloudflare Workflows](https://developers.cloudflare.com/workflows/)
- [Zod Documentation](https://zod.dev/)

## License

[Your License Here]
