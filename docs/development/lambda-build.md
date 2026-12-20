# Lambda build

The root build produces bundled Node.js 24 CommonJS entrypoints in `dist/lambda`.
The GitHub Actions build runs `pnpm build:lambda` as part of `pnpm build`.
Each function exports `handler`:

| Bundle | Lambda handler setting |
| --- | --- |
| `apiGateway.cjs` | `apiGateway.handler` |
| `deletionQueue.cjs` | `deletionQueue.handler` |
| `scheduledVerification.cjs` | `scheduledVerification.handler` |

Package each bundle and its source map at the root of its own Lambda ZIP.
The API entrypoint expects API Gateway HTTP API v2 events. The deletion worker
expects SQS events with partial batch response enabled. The scheduled worker
expects the EventBridge rule's configured JSON input. Restrict invocation of
the scheduled worker to the intended rule and trusted deployment principals.

Configure database, Cognito, queue, signing and optional connector settings for
each function as required by its runtime. Use separate least privilege roles.
Review network access, costs, retention, failure destinations and IAM before
provisioning. The build does not deploy resources. The `pg-native` optional
native module is external; the application uses the JavaScript PostgreSQL client.
