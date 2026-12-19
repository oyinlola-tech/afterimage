import {
  SendMessageBatchCommand,
  SQSClient,
  type SendMessageBatchCommandOutput,
} from "@aws-sdk/client-sqs";
import type { DeletionJobPublisher } from "../interfaces";
import { deletionQueueUnavailable } from "../errors";

type Configuration = { queueUrl: string; region: string };

export function createSqsDeletionJobPublisher(configuration: Configuration): DeletionJobPublisher {
  const client = new SQSClient({ region: configuration.region });
  return {
    async publish(messages) {
      for (let offset = 0; offset < messages.length; offset += 10) {
        const batch = messages.slice(offset, offset + 10);
        let response: SendMessageBatchCommandOutput;
        try {
          response = await client.send(new SendMessageBatchCommand({
            QueueUrl: configuration.queueUrl,
            Entries: batch.map((message) => ({
              Id: message.jobId,
              MessageBody: JSON.stringify(message),
            })),
          }));
        } catch {
          throw deletionQueueUnavailable();
        }
        if (response.Failed?.length) throw deletionQueueUnavailable();
      }
    },
  };
}
