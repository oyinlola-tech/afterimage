import { describe, expect, it } from "vitest";
import { ConfigurationError } from "../../src/errors";
import { loadS3DeletionConfig } from "../../src/configs";

describe("S3 deletion configuration", () => {
  it("keeps the connector disabled when no buckets are allowlisted", () => {
    const configuration = loadS3DeletionConfig({});
    expect(configuration.allowedBuckets).toEqual([]);
    expect(configuration.region).toBeUndefined();
  });

  it("trims and de-duplicates the explicit bucket allowlist", () => {
    const configuration = loadS3DeletionConfig({
      AWS_REGION: "us-east-1",
      S3_DELETION_ALLOWED_BUCKETS: " team-data ,team-data ",
    });
    expect(configuration).toEqual({ allowedBuckets: ["team-data"], region: "us-east-1" });
  });

  it("rejects an allowlist without a region or with an invalid bucket name", () => {
    expect(() => loadS3DeletionConfig({ S3_DELETION_ALLOWED_BUCKETS: "team-data" }))
      .toThrow(ConfigurationError);
    expect(() => loadS3DeletionConfig({
      AWS_REGION: "us-east-1",
      S3_DELETION_ALLOWED_BUCKETS: "invalid_bucket_name",
    })).toThrow(ConfigurationError);
  });
});
