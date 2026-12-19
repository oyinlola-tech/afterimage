import {
  DeleteObjectCommand,
  GetBucketVersioningCommand,
  ListObjectsV2Command,
  S3Client,
} from "@aws-sdk/client-s3";
import { S3_DELETION_MAX_ATTEMPTS, S3_DELETION_REQUEST_TIMEOUT_MS } from "../constants";
import { S3VersioningStatus } from "../enums";
import type { ObjectStoreDeletionClient, ObjectStorePresenceClient } from "../interfaces";

export function createS3ObjectStoreClient(region: string): ObjectStoreDeletionClient & ObjectStorePresenceClient {
  const client = new S3Client({
    region,
    maxAttempts: S3_DELETION_MAX_ATTEMPTS,
    requestHandler: { requestTimeout: S3_DELETION_REQUEST_TIMEOUT_MS },
  });
  return {
    async getBucketVersioning(bucket) {
      const result = await client.send(new GetBucketVersioningCommand({ Bucket: bucket }));
      return result.Status === S3VersioningStatus.Enabled || result.Status === S3VersioningStatus.Suspended
        ? result.Status
        : null;
    },
    async deleteObject(bucket, key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
    async objectExists(bucket, key) {
      const result = await client.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: key, MaxKeys: 1 }));
      return result.Contents?.some((item) => item.Key === key) ?? false;
    },
  };
}
