# Afterimage

Afterimage is a web interface exploring AI data lineage, deletion requests, retrieval checks and evidence.

## Run the frontend

Install Node.js 24 and pnpm 11.24.0, then run

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000 for the public site. The console at /console retains its API client and requires a separately configured identity provider and API to operate.

## Workspace

- `apps/web` contains the Next.js interface.
- `packages/contracts` contains shared schemas and types used by the interface.
- `packages/sdk` contains the browser-compatible API client.

The backend, CLI, database migrations and infrastructure implementation have been removed from this workspace.
