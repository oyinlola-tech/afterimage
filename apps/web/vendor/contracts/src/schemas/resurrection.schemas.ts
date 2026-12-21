import { LIMITS } from "../constants";
import { ResurrectionDisposition, ResurrectionResolution } from "../enums";
import { z } from "zod";
import { fingerprintDigestSchema } from "./api.schemas";

const id = z.uuid();
export const resurrectionDispositionSchema = z.enum(ResurrectionDisposition);
export const resurrectionResolutionSchema = z.enum(ResurrectionResolution);
const resurrectionViewSchema = z.strictObject({
  id,
  projectId: id,
  sourceId: id,
  tombstoneId: id,
  disposition: resurrectionDispositionSchema,
  detectedAt: z.string().datetime(),
  resolution: resurrectionResolutionSchema.nullable(),
  resolvedAt: z.string().datetime().nullable(),
});

export const checkResurrectionSchema = z.strictObject({
  projectId: id,
  fingerprintDigests: z.array(fingerprintDigestSchema).min(1).max(LIMITS.pageSizeMax),
});

export const listResurrectionEventsSchema = z.strictObject({
  projectId: id,
  limit: z.coerce.number().int().min(1).max(LIMITS.pageSizeMax).default(LIMITS.pageSizeDefault),
  offset: z.coerce.number().int().min(0).default(0),
});

export const resolveResurrectionSchema = z.strictObject({
  eventId: id,
  resolution: resurrectionResolutionSchema,
});

export const resurrectionListResponseSchema = z.strictObject({
  data: z.strictObject({
    items: z.array(resurrectionViewSchema),
    total: z.number().int().nonnegative(),
    limit: z.number().int().positive(),
    offset: z.number().int().nonnegative(),
  }),
  requestId: z.string().min(1),
});

export const resurrectionCheckResponseSchema = z.strictObject({
  data: z.strictObject({ items: z.array(resurrectionViewSchema) }),
  requestId: z.string().min(1),
});
