# API Package

Native Cloudflare Workers API with TypeScript for the Insurance App.

## Development

```bash
bun install
bun run dev
```

## Deployment

```bash
bun run deploy
```

## Type Generation

For generating/synchronizing types based on your Worker configuration:

```bash
bun run cf-typegen
```

This generates the `CloudflareBindings` interface from your `wrangler.jsonc` configuration.

## API Structure

The API uses native Cloudflare Workers fetch handlers:

```ts
// src/index.ts
export default {
  async fetch(
    request: Request,
    env: CloudflareBindings,
    ctx: ExecutionContext
  ): Promise<Response> {
    // Handle requests using native fetch API
    return new Response(JSON.stringify({ message: "Hello World" }), {
      headers: { "Content-Type": "application/json" },
    });
  },
} satisfies ExportedHandler<CloudflareBindings>;
```

## Cloudflare Bindings

The following bindings are configured in `wrangler.jsonc`:

- **D1 Database**: `insurance_db` - Policy and insured data storage
- **Workflow**: `issuance_workflow` - Async policy processing via `PolicyIssuanceWorkflow` class
- **Queue**: `insurance_queue` - Message queue producer
- **R2 Bucket**: `bucket` - Document and PDF storage
- **AI**: `ai` - Cloudflare AI inference binding

## Validation

Request validation uses Zod schemas defined in `src/request.schema.ts`:

```ts
import { policySchema } from "./request.schema";

const validationResult = await policySchema.safeParseAsync(body);
if (!validationResult.success) {
  return new Response(JSON.stringify(validationResult.error), { status: 400 });
}
```

## Workflows

The `PolicyIssuanceWorkflow` class handles async policy processing steps:

1. Calculate policy premium
2. Update policy premium in database
3. Generate policy risk description
4. Generate PDF file
5. Update final policy data

## Linting

```bash
bun run lint      # Check code style
bun run lint:fix  # Fix auto-fixable issues
```
