# Backend deployment

The optional `infrastructure/backend.template.yaml` creates an HTTP API, API
Lambda, deletion worker, encrypted SQS queue and dead-letter queue, and IAM
roles. It expects an existing PostgreSQL database, Cognito pool and app client,
VPC subnets and security groups, and a regional S3 bucket containing the
Lambda ZIPs described in [Lambda build](lambda-build.md).

The database secret must contain a `url` field. CloudFormation resolves the
secret into the Lambda environment during deployment. Restrict access to
function configuration and the secret; rotating the secret requires updating
the function configuration. The deployment principal needs permission to
resolve it. The database must accept TLS connections from the supplied network.
Provide outbound access to AWS APIs through suitable VPC endpoints or egress.

Before deploying, review the account, region, network access, database
migrations and backup policy, IAM, and expected usage. Costs can include API
Gateway requests, Lambda duration, SQS requests, database capacity, secret
storage, S3, network egress or NAT, and KMS operations. Pricing depends on
region and traffic. The template does not create the database, Cognito pool,
artifact bucket, or signing key. No resources have been provisioned by adding
this file.

Apply the ordered SQL migrations using the repository migration procedure
before starting the functions. Set `AllowedOrigin` to the exact dashboard
origin. Set `ReceiptKeyArn` to an RSA SIGN_VERIFY key to enable signing; the
key policy must permit the API role. Historical key verification and scheduled
verification require additional configuration outside this template.

After an approved deployment, use the stack's `ApiUrl` output to configure
the dashboard and CLI. Verify authenticated requests, queue processing,
database isolation and receipt signatures in the deployed environment.
