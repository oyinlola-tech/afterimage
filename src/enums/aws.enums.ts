export const S3VersioningStatus = {
  Enabled: "Enabled",
  Suspended: "Suspended",
} as const;
export type S3VersioningStatus = (typeof S3VersioningStatus)[keyof typeof S3VersioningStatus];
