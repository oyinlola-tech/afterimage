import { LIMITS } from "../constants";
import { z } from "zod";
import {
  deletionAttemptErrorClassSchema,
  deletionAttemptResultSchema,
  deletionOperationSchema,
  deletionJobStatusSchema,
  deletionStatusSchema,
  retryStateSchema,
  deletionViewSchema,
} from "./api.schemas";

const id = z.uuid();

export const listDeletionsSchema = z.strictObject({
  projectId: id,
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});
export const deletionListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(deletionViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});

export const executeDeletionSchema = z.strictObject({
  deletionId: id,
  idempotencyKey: z.string().min(1).max(LIMITS.idempotencyKeyMaxLength),
  scopeKeys: z.array(z.string().min(1).max(LIMITS.deletionScopeKeyMaxLength)).min(1)
    .max(LIMITS.verificationScopeMax).optional()
    .refine((keys) => keys === undefined || new Set(keys).size === keys.length),
});
export const getDeletionExecutionSchema = z.strictObject({ deletionId: id });

export const deletionAttemptViewSchema = z.strictObject({
  id,
  deletionId: id,
  scopeKey: z.string().min(1).max(LIMITS.deletionScopeKeyMaxLength),
  connectorId: id,
  artifactId: id.nullable(),
  attemptNumber: z.number().int().positive(),
  operation: deletionOperationSchema,
  result: deletionAttemptResultSchema,
  errorClass: deletionAttemptErrorClassSchema.nullable(),
  retryState: retryStateSchema,
  startedAt: z.string().datetime().nullable(),
  completedAt: z.string().datetime().nullable(),
});

export const deletionExecutionResponseSchema = z.strictObject({
  data: z.strictObject({
    deletionId: id,
    status: deletionStatusSchema,
    jobIds: z.array(id),
    items: z.array(deletionAttemptViewSchema),
  }),
  requestId: z.string().min(1),
});

export const deletionExecutionStatusResponseSchema = z.strictObject({
  data: z.strictObject({
    deletionId: id,
    items: z.array(deletionAttemptViewSchema.extend({
      job: z.strictObject({
        id,
        status: deletionJobStatusSchema,
        claimCount: z.number().int().nonnegative(),
        createdAt: z.string().datetime(),
        startedAt: z.string().datetime().nullable(),
        completedAt: z.string().datetime().nullable(),
      }).nullable(),
    })),
  }),
  requestId: z.string().min(1),
});

export const listTombstonesSchema = z.strictObject({
  projectId: id,
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});
export const tombstoneViewSchema = z.strictObject({
  id,
  projectId: id,
  sourceId: id,
  deletionId: id,
  createdAt: z.string().datetime(),
});
export const tombstoneListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(tombstoneViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});
