# Development setup

## Prerequisites

- Node.js 22 or later.
- pnpm 11.24.0 (matches `package.json`).
- GitHub access for automated quality checks.

## Run the current landing page

From the repository root:

```sh
pnpm install
pnpm dev
```

Open `http://localhost:3000`. The marketing page runs without AWS credentials. It is not a deployed application console and does not execute deletion workflows.

## Automated checks

Project instruction: run all tests, Playwright, lint, formatting, type checks, and production builds on GitHub Actions only. Do not run those automated checks on the developer PC. The workflow is `.github/workflows/ci.yml` and runs on pull requests and pushes to `main`. Push a revision and review the GitHub Actions result for that exact revision; a configured workflow is not evidence of a green run.

## Environment and AWS

`.env.example` is a placeholder for future configuration. No database, authentication provider, AWS integration, or cloud environment is required to view the current page. Do not provision resources or add credentials until the deployment architecture and expected costs are reviewed. Never put AWS secrets in browser-visible variables.

## Frontend implementation guidance

Read [the frontend product brief](frontend-product-brief.md) and [system overview](../architecture/system-overview.md) before building app screens. The backend contracts are not complete yet. Use clearly labeled synthetic fixtures for UI development and avoid presenting fixtures or the current marketing visualization as live provider results.
