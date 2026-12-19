import { z } from "@afterimage/contracts";
import { S3_BUCKET_NAME_PATTERN } from "../constants";
import { invalidS3DeletionConfiguration } from "../errors";

const s3BucketNameSchema = z.string().regex(S3_BUCKET_NAME_PATTERN)
  .refine((bucket) => !bucket.includes("..") && !isIpv4Address(bucket) && !bucket.endsWith("--x-s3"));

const s3DeletionEnvironmentSchema = z.object({
  AWS_REGION: z.string().trim().min(1).optional(),
  S3_DELETION_ALLOWED_BUCKETS: z.string().default("")
    .transform((value) => [...new Set(value.split(",").map((bucket) => bucket.trim()).filter(Boolean))])
    .pipe(z.array(s3BucketNameSchema)),
}).superRefine((environment, context) => {
  if (environment.S3_DELETION_ALLOWED_BUCKETS.length > 0 && !environment.AWS_REGION) {
    context.addIssue({ code: "custom", path: ["AWS_REGION"], message: "AWS_REGION is required for S3 deletion" });
  }
});

export function loadS3DeletionConfig(environment: NodeJS.ProcessEnv = process.env) {
  const parsed = s3DeletionEnvironmentSchema.safeParse(environment);
  if (!parsed.success) throw invalidS3DeletionConfiguration();
  return {
    allowedBuckets: parsed.data.S3_DELETION_ALLOWED_BUCKETS,
    region: parsed.data.AWS_REGION,
  };
}

function isIpv4Address(value: string): boolean {
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(value);
}
