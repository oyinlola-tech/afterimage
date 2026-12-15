# Decision 0001: local-first Next.js application

- **Status:** Accepted for the repository foundation; production hosting decision remains open.
- **Context:** The first milestone is a landing page that must run locally without AWS credentials. The target product brief calls for AWS Amplify Gen 3, but the selected Next.js hosting path and app requirements must be validated before provisioning infrastructure.
- **Decision:** Keep the web application as a Next.js App Router app in `apps/web`. Keep `amplify.jsonc` as a stub and do not create cloud resources in this milestone. Re-evaluate the current Amplify Next.js hosting support and deployment model before choosing a public production path.
- **Consequences:** The page can be developed independently of AWS. The repository does not yet satisfy the hackathon requirement for a live Amplify deployment. AWS resource choices, costs, regions, authentication, database and migration workflow remain to be decided and verified.

The project's Next.js dependency is `^16.5.1`; update this record when the deployed version or hosting decision changes. Consult the [official Amplify Next.js hosting documentation](https://docs.amplify.aws/nextjs/deploy-and-host/self-hosting/frameworks/) at decision time because hosting support can change.
