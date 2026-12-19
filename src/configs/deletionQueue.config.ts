import { z } from "@afterimage/contracts";
import { invalidDeletionQueueConfiguration } from "../errors";

const deletionQueueEnvironmentSchema = z.object({
  DELETION_QUEUE_URL: z.url(),
  AWS_REGION: z.string().trim().min(1),
});

export function loadDeletionQueueConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = deletionQueueEnvironmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidDeletionQueueConfiguration();
  return { queueUrl: parsed.data.DELETION_QUEUE_URL, region: parsed.data.AWS_REGION };
}
