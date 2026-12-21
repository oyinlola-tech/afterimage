import { z } from "zod";

export const deletionJobMessageSchema = z.strictObject({
  organizationId: z.uuid(),
  jobId: z.uuid(),
});

export type DeletionJobMessage = z.infer<typeof deletionJobMessageSchema>;
