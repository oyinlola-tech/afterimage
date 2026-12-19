# Deletion queue integration

The API persists deletion attempts and job rows in its tenant-scoped transaction, then publishes `{ organizationId, jobId }` messages to SQS. If publication fails, the API reports the centralized service-unavailable error; retrying with the same idempotency key republishes the durable job IDs. This is post-commit dispatch with client-driven retry, not an autonomous database outbox poller.

`infrastructure/deletion-queue.template.yaml` defines an encrypted SQS queue, a dead-letter queue, a least-privilege API publish policy, a worker consume policy, and a Lambda event-source mapping with partial-batch failure reporting. It attaches to existing API and worker roles/functions; it does not create the API, worker Lambda, database, VPC, Cognito pool, or deployment pipeline.

## Integration steps

1. Deploy and review this template in the intended AWS account and region, supplying existing API/worker role names and the worker function ARN.
2. Set `DELETION_QUEUE_URL` to the `DeletionQueueUrl` stack output on the API runtime and set `AWS_REGION` to the queue region.
3. Set the worker’s database and Cognito-independent runtime requirements (`DATABASE_URL`, `DATABASE_POOL_MAX`, and `NODE_ENV`) and ensure its database role can set tenant context and access the job tables under RLS.
4. Package the TypeScript `src/apis/aws/deletionQueue.handler.ts` handler as the Lambda entrypoint. Keep its timeout below the 60-second job lease and the 180-second SQS visibility timeout; connector request timeouts must fit inside the Lambda timeout.
5. Inspect the DLQ and worker failures operationally. The template creates the DLQ but does not include alarms, redrive automation, dashboards, or scheduled retries.

The worker composes the local simulation connector and an optional S3 connector. S3 deletion is disabled unless exact buckets are supplied with `S3_DELETION_ALLOWED_BUCKETS`; the worker also checks versioning and refuses enabled or suspended versioned buckets because key-only deletion would leave old versions behind. The API can check exact object-key presence in the same allowlisted unversioned buckets, but this does not verify downstream retrieval. See [S3 deletion connector](s3-deletion-connector.md) for IAM scope and limitations. Connector exceptions release a job for SQS redelivery; after five job claims, the attempt is marked failed and the message is acknowledged. The queue redrive count of ten allows room for busy duplicate deliveries and keeps an independent DLQ for malformed messages and infrastructure failures. No resources described here have been deployed, and no AWS runtime has been exercised.
