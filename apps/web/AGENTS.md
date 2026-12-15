<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Afterimage web rules

- Keep marketing pages and application routes separate as those routes are added.
- Prefer Server Components. Use Client Components only for browser interaction.
- Do not put backend or AWS business logic, credentials, or secrets in this package.
- Keep synthetic demonstration data explicitly labeled and avoid claims of production integrations.
- Keep source files below 250 handwritten lines.
- Every source-code module directory must provide an `index.ts` barrel that re-exports its public files. Reuse shared constants, enums, errors, and public contracts from their designated directories; do not redeclare them in components or feature modules. Keep route files and static assets aligned with the framework conventions.
