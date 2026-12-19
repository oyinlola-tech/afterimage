# AWS Amplify Gen 3 setup

## Repository configuration

The Next.js app is in `apps/web`; the repository root owns the pnpm workspace and lockfile. Root `amplify.jsonc` runs the AWS Next.js adapter and writes output to `apps/web/.amplify`. Root `.npmrc` sets `node-linker=hoisted`, as required for pnpm monorepos. The install command pins pnpm to the version in `package.json` and installs from the workspace root.

This configuration enables a Gen 3 hosting build. It does not create a cloud app, backend, database, authentication service, or public URL. No AWS resources have been provisioned. The current API still uses Cognito and PostgreSQL independently; this config intentionally has no Amplify `backend` block.

## Agent Toolkit skill evidence

The AWS Agent Toolkit installer reported `aws-amplify is already installed (v3)` at `/home/oyinlola/.agents/skills/aws-amplify` when checked on 2026-12-15. The skill and current AWS documentation were used to configure the Gen 3 Next.js adapter, pnpm monorepo install, and Node.js runtime alignment. Keep the installer output or a screenshot from the AWS Agent Toolkit for the Builder Center submission; this note alone is not a screenshot of the Toolkit.

The AWS CLI installed on the development machine was `2.36.17` and did not include `aws amplifygen3` at the time of this check. The Agent Toolkit skill installer was available. Do not treat the config as a successful Amplify build or deployment.

## Deployment gate

Before creating cloud resources, review the selected AWS account, region, current Amplify plan, expected cost and public-access requirements. Then update the AWS CLI to a version that provides `amplifygen3`, create the monorepo app with `--filter apps/web`, and deploy to the preview environment. A successful deployment must be verified from the deployment output and public URL. The app must then be connected to a supported API deployment before its workflows can be described as operational.

AWS references: [Next.js support](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html), [pnpm monorepo configuration](https://docs.aws.amazon.com/amplify/hosting/userguide/monorepo-configuration.html), and [Gen 3 deployment guide](https://docs.aws.amazon.com/amplify/latest/userguide/migrate-app.html).
