import { z } from "zod";
import { API_INFO, CONTROLLED_VECTOR_LIMITS, LIMITS } from "../constants";
import {
  ArtifactKind,
  ArtifactVerdict,
  DeletionStatus,
  DeletionScopeBlockReason,
  DeletionJobStatus,
  DeletionAttemptResult,
  DeletionAttemptErrorClass,
  DeletionOperation,
  ObservationOutcome,
  RetryState,
  Role,
  SystemKind,
  ConnectorCapability,
  ConnectorHealth,
} from "../enums";

export const identityResponseSchema = z.strictObject({
  data: z.strictObject({
    subject: z.string().min(1),
    organizationId: z.uuid(),
    role: z.enum(Role),
  }),
  requestId: z.string().min(1),
});
export const getProjectSchema = z.strictObject({ projectId: z.uuid() });
export const checkConnectorSchema = z.strictObject({ connectorId: z.uuid() });
export const connectorHealthResponseSchema = z.strictObject({
  data: z.strictObject({
    connectorId: z.uuid(),
    status: z.enum(ConnectorHealth),
    checkedAt: z.string().datetime(),
  }),
  requestId: z.string().min(1),
});

const id = z.uuid();
const name = z.string().trim().min(1).max(LIMITS.nameMaxLength);
const externalRef = z.string().trim().min(1).max(LIMITS.externalRefMaxLength);
export const fingerprintDigestSchema = z.string().regex(/^[a-f0-9]{64}$/i);

export const roleSchema = z.enum(Role);
export const systemKindSchema = z.enum(SystemKind);
export const connectorCapabilitySchema = z.enum(ConnectorCapability);
export const artifactKindSchema = z.enum(ArtifactKind);
export const artifactVerdictSchema = z.enum(ArtifactVerdict);
export const observationOutcomeSchema = z.enum(ObservationOutcome);

export const addMemberSchema = z.strictObject({ userId: externalRef, role: roleSchema });

export const createProjectSchema = z.strictObject({
  name,
  description: z.string().trim().max(LIMITS.descriptionMaxLength).default(""),
});
export const listProjectsSchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});
export const listConnectorsSchema = z.strictObject({
  projectId: id,
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});

export const registerSourceSchema = z.strictObject({
  projectId: id,
  connectorId: id,
  name,
  externalRef,
  fingerprintDigest: fingerprintDigestSchema,
});
export const setLegalHoldSchema = z.strictObject({ sourceId: id, held: z.boolean() });
export const listSourcesSchema = z.strictObject({
  projectId: id.optional(),
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});

export const registerConnectorSchema = z.strictObject({
  projectId: id,
  name,
  systemKind: systemKindSchema,
  endpointRef: externalRef,
  capabilities: z.array(connectorCapabilitySchema).max(LIMITS.connectorCapabilitiesMax).default([]),
});

export const recordArtifactSchema = z.strictObject({
  projectId: id,
  sourceId: id,
  parentArtifactIds: z.array(id).max(LIMITS.lineageParentsMax).default([]),
  connectorId: id,
  kind: artifactKindSchema,
  locator: externalRef,
  embedding: z.array(z.number().finite()).min(1).max(CONTROLLED_VECTOR_LIMITS.dimensions)
    .refine((values) => values.some((value) => value !== 0)).optional(),
});
export const artifactRecordSchema = recordArtifactSchema.omit({ embedding: true }).extend({
  id,
  organizationId: id,
  createdAt: z.string().datetime(),
});
export const searchVectorsSchema = z.strictObject({
  connectorId: id,
  embedding: z.array(z.number().finite()).min(1).max(CONTROLLED_VECTOR_LIMITS.dimensions)
    .refine((values) => values.some((value) => value !== 0)),
  limit: z.number().int().min(1).max(CONTROLLED_VECTOR_LIMITS.results).default(10),
});
export const searchVectorsResponseSchema = z.strictObject({
  data: z.array(z.strictObject({ locator: externalRef, score: z.number().min(-1).max(1) })),
  requestId: z.string().min(1),
});
export const getSourceLineageSchema = z.strictObject({ sourceId: id });

export const requestDeletionSchema = z.strictObject({
  sourceId: id,
  reason: z.string().trim().min(1).max(LIMITS.reasonMaxLength),
  idempotencyKey: z.string().min(1).max(LIMITS.idempotencyKeyMaxLength),
});
export const previewDeletionScopeSchema = z.strictObject({ sourceId: id });
export const deletionScopeBlockReasonSchema = z.enum(DeletionScopeBlockReason);
export const deletionStatusSchema = z.enum(DeletionStatus);
export const deletionJobStatusSchema = z.enum(DeletionJobStatus);
export const deletionOperationSchema = z.enum(DeletionOperation);
export const deletionAttemptResultSchema = z.enum(DeletionAttemptResult);
export const retryStateSchema = z.enum(RetryState);
export const deletionAttemptErrorClassSchema = z.enum(DeletionAttemptErrorClass);
export const artifactCheckSchema = z.strictObject({
  artifactId: id,
  connectorId: id.nullable(),
  outcome: observationOutcomeSchema,
  verdict: z.enum(ArtifactVerdict),
  observedAt: z.string().datetime(),
});
export const deletionScopeSchema = z.strictObject({
  artifactIds: z.array(id),
  checks: z.array(artifactCheckSchema),
});
export const getDeletionSchema = z.strictObject({ deletionId: id });

export const tenantIdSchema = z.uuid();

export const issueReceiptSchema = z.strictObject({ deletionId: id });
export const getReceiptSchema = z.strictObject({ receiptId: id });

export const pageSchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});

export const apiStatusSchema = z.strictObject({
  data: z.strictObject({
    service: z.literal(API_INFO.service),
    status: z.literal(API_INFO.status),
    apiVersion: z.literal(API_INFO.version),
  }),
  requestId: z.string().min(1),
});

export const sourceViewSchema = z.strictObject({
  id,
  projectId: id,
  connectorId: id,
  name,
  externalRef,
  legalHold: z.boolean(),
  deletedAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export const sourceResponseSchema = z.strictObject({
  data: sourceViewSchema,
  requestId: z.string().min(1),
});
export const sourceListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(sourceViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});
export const projectViewSchema = z.strictObject({
  id,
  name,
  description: z.string(),
  createdAt: z.string().datetime(),
});
export const projectResponseSchema = z.strictObject({ data: projectViewSchema, requestId: z.string().min(1) });
export const projectListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(projectViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});

export const connectorViewSchema = z.strictObject({
  id,
  projectId: id,
  name,
  systemKind: systemKindSchema,
  endpointRef: externalRef,
  capabilities: z.array(connectorCapabilitySchema),
  createdAt: z.string().datetime(),
});
export const connectorResponseSchema = z.strictObject({
  data: connectorViewSchema,
  requestId: z.string().min(1),
});
export const connectorListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(connectorViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});
export const artifactViewSchema = z.strictObject({
  id,
  projectId: id,
  sourceId: id,
  parentArtifactIds: z.array(id),
  connectorId: id,
  kind: artifactKindSchema,
  locator: externalRef,
  createdAt: z.string().datetime(),
});
export const artifactResponseSchema = z.strictObject({
  data: artifactViewSchema,
  requestId: z.string().min(1),
});
export const sourceLineageResponseSchema = z.strictObject({
  data: z.strictObject({
    source: sourceViewSchema,
    artifacts: z.array(artifactViewSchema),
    trace: z.array(z.strictObject({
      artifactId: id,
      depth: z.number().int().positive(),
      parentIds: z.array(id),
    })),
  }),
  requestId: z.string().min(1),
});
export const deletionScopePreviewResponseSchema = z.strictObject({
  data: z.strictObject({
    source: sourceViewSchema,
    artifacts: z.array(artifactViewSchema),
    artifactIds: z.array(id),
    blockedReason: deletionScopeBlockReasonSchema.nullable(),
  }),
  requestId: z.string().min(1),
});
export const deletionViewSchema = z.strictObject({
  id,
  projectId: id,
  sourceId: id,
  status: deletionStatusSchema,
  reason: z.string(),
  artifactIds: z.array(id),
  checks: z.array(artifactCheckSchema),
  requestedAt: z.string().datetime(),
  completedAt: z.string().datetime().nullable(),
});
export const deletionResponseSchema = z.strictObject({
  data: deletionViewSchema,
  requestId: z.string().min(1),
});

export const idParamSchema = z.strictObject({ id });
