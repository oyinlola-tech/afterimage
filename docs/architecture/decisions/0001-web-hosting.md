# Decision 0001: Next.js application hosted by Amplify Gen 3

- **Status:** Accepted for repository configuration; cloud app and deployment remain unprovisioned.
- **Context:** The product brief requires AWS Amplify Gen 3. Current AWS documentation supports Next.js 15.5.15 and later, recommends 16.2 and later, and provides a Next.js adapter. This repository uses Next.js 16.5.1 in a pnpm workspace with the app under `apps/web`.
- **Decision:** Keep the Next.js App Router app in `apps/web`; configure root `amplify.jsonc` with the Gen 3 Next.js adapter, `apps/web/.amplify` output, and pinned pnpm installation. Add the root pnpm hoisted linker required by Amplify's pnpm monorepo instructions. Do not add an Amplify backend block: the current API uses Cognito and an external PostgreSQL service, and no verified migration plan exists.
- **Consequences:** The repository has a hosting build configuration but no AWS app, database, auth backend, or public deployment. Creating an app and deploying it provisions AWS resources and remains a separate cost-reviewed step.

The project's Next.js dependency is `^16.5.1`. See [Amplify's Next.js support](https://docs.aws.amazon.com/amplify/latest/userguide/ssr-amplify-support.html), [monorepo setup](https://docs.aws.amazon.com/amplify/hosting/userguide/monorepo-configuration.html), and the [current deployment guide](https://docs.aws.amazon.com/amplify/latest/userguide/migrate-app.html) when deploying.
