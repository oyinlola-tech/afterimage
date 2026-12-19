import type { SQSHandler } from "aws-lambda";
import { deletionJobMessageSchema } from "@afterimage/contracts";
import { createDeletionWorkerRuntime, processDeletionJob } from "../../jobs";

let workerRuntime: ReturnType<typeof createDeletionWorkerRuntime> | undefined;

export const handler: SQSHandler = async (event) => {
  workerRuntime ??= createDeletionWorkerRuntime();
  const batchItemFailures: { itemIdentifier: string }[] = [];
  for (const record of event.Records) {
    try {
      const message = deletionJobMessageSchema.parse(JSON.parse(record.body));
      const outcome = await processDeletionJob(message.organizationId, message.jobId, {
        unitOfWork: workerRuntime.unitOfWork,
        connectors: workerRuntime.connectors,
        clock: workerRuntime.clock,
        ids: workerRuntime.ids,
      });
      if (outcome === "busy") batchItemFailures.push({ itemIdentifier: record.messageId });
    } catch {
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
};
