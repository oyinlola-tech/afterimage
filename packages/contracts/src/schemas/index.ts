import { z } from "zod";
import { LIMITS } from "../constants";
import { ArtifactKind, ObservationOutcome, Role, SystemKind } from "../enums";

const id = z.uuid();
const name = z.string().trim().min(1).max(LIMITS.nameMaxLength);
const externalRef = z.string().trim().min(1).max(LIMITS.externalRefMaxLength);

export const roleSchema = z.enum(Role);
export const systemKindSchema = z.enum(SystemKind);
export const artifactKindSchema = z.enum(ArtifactKind);
export const observationOutcomeSchema = z.enum(ObservationOutcome);

export const createOrganizationSchema = z.strictObject({ name });
export const addMemberSchema = z.strictObject({ userId: externalRef, role: roleSchema });

export const createProjectSchema = z.strictObject({
  name,
  description: z.string().trim().max(LIMITS.descriptionMaxLength).default(""),
});

export const registerSourceSchema = z.strictObject({
  projectId: id,
  name,
  externalRef,
  fingerprint: z.string().min(1).max(LIMITS.fingerprintMaxLength),
});

export const registerConnectorSchema = z.strictObject({
  projectId: id,
  name,
  systemKind: systemKindSchema,
  endpointRef: externalRef,
});

export const recordArtifactSchema = z.strictObject({
  projectId: id,
  sourceId: id,
  parentArtifactId: id.nullable(),
  connectorId: id,
  kind: artifactKindSchema,
  locator: externalRef,
});

export const requestDeletionSchema = z.strictObject({
  sourceId: id,
  reason: z.string().trim().min(1).max(LIMITS.reasonMaxLength),
  idempotencyKey: z.string().min(1).max(LIMITS.idempotencyKeyMaxLength),
});

export const tenantIdSchema = z.uuid();

export const runVerificationSchema = z.strictObject({ deletionId: id });
export const issueReceiptSchema = z.strictObject({ deletionId: id });
export const setLegalHoldSchema = z.strictObject({ sourceId: id, held: z.boolean() });

export const checkResurrectionSchema = z.strictObject({
  projectId: id,
  fingerprintDigests: z
    .array(z.string().min(1).max(LIMITS.fingerprintMaxLength))
    .min(1)
    .max(LIMITS.pageSizeMax),
});

export const listResurrectionEventsSchema = z.strictObject({
  projectId: id,
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});

export const pageSchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});

export const idParamSchema = z.strictObject({ id });
